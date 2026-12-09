package main

import (
	"context"
	"embed"
	"encoding/json"
	"io/fs"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"strings"
	"syscall"
	"time"
)

//go:embed all:web
var webFiles embed.FS

const (
	defaultPort  = "8080"
	defaultThick = 0.60
	minDraw      = 20.0
	maxDraw      = 300.0
	minRatio     = 1.0
	maxRatio     = 12.0
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	dist, err := fs.Sub(webFiles, "web")
	if err != nil {
		log.Fatalf("静态资源加载失败: %v", err)
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", handleHealth)
	mux.HandleFunc("GET /api/config", handleConfig)
	mux.HandleFunc("GET /api/calc", handleCalc)
	mux.Handle("/", http.FileServer(http.FS(dist)))

	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           withLogging(withCORS(mux)),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Printf("弹弓皮筋助手已启动 → http://localhost:%s", port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("服务启动失败: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("收到退出信号，正在关闭服务…")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 8*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("关闭超时: %v", err)
	}
	log.Println("服务已退出")
}

// withCORS 允许跨域调用接口，便于脚本或其他前端直接使用
func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/") {
			w.Header().Set("Access-Control-Allow-Origin", "*")
			w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		}
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// withLogging 简单访问日志
func withLogging(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		if strings.HasPrefix(r.URL.Path, "/api/") {
			log.Printf("%s %s %s", r.Method, r.URL.RequestURI(), time.Since(start).Round(time.Millisecond))
		}
	})
}

func writeJSON(w http.ResponseWriter, status int, v interface{}) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	enc := json.NewEncoder(w)
	enc.SetEscapeHTML(false)
	if err := enc.Encode(v); err != nil {
		log.Printf("写入响应失败: %v", err)
	}
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status": "ok",
		"time":   time.Now().Format(time.RFC3339),
	})
}

func handleConfig(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]interface{}{
		"version":         Version,
		"ratioTables":     RatioTables,
		"specTables":      SpecTables,
		"bands":           Bands,
		"tapers":          Tapers,
		"defaultTaper":    DefaultTaper,
		"allowance":       Allowance,
		"tieLoss":         TieLoss,
		"clayOffset":      ClayOffset,
		"handOffset":      HandOffset,
		"ratioFloor":      RatioFloor,
		"ratioCeil":       RatioCeil,
		"personal":        DefaultPersonal,
		"personalFactors": PersonalFactors,
	})
}

// handleCalc GET /api/calc?draw=80&thick=0.6&taper=2515&ratio=5.0
func handleCalc(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()

	draw, err := strconv.ParseFloat(strings.TrimSpace(q.Get("draw")), 64)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": "参数 draw 必填，且需为数字（单位 cm），例如 /api/calc?draw=80",
		})
		return
	}
	if draw < minDraw || draw > maxDraw {
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": "拉距需在 20–300 cm 之间",
		})
		return
	}

	// 锥度：空则用默认锥度；不支持的锥度直接报错，避免给出错误数据
	taper, ok := TaperOf(q.Get("taper"))
	if !ok {
		code := strings.TrimSpace(q.Get("taper"))
		if code == "" {
			code = DefaultTaper
		}
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": "不支持的锥度 " + code + "，目前可算的锥度为：" + strings.Join(CalculableTapers(), " / "),
		})
		return
	}

	thick := defaultThick
	if v := strings.TrimSpace(q.Get("thick")); v != "" {
		parsed, err := strconv.ParseFloat(v, 64)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "参数 thick 需为数字（单位 mm）"})
			return
		}
		thick = parsed
	}
	if RatioOf(taper.Code, thick, 0) == 0 {
		vals := make([]string, 0, len(RatioTables[taper.Code]))
		for _, r := range RatioTables[taper.Code] {
			vals = append(vals, strconv.FormatFloat(r.Thick, 'f', 2, 64))
		}
		writeJSON(w, http.StatusBadRequest, map[string]string{
			"error": "不支持的皮筋厚度，可选值：" + strings.Join(vals, " / ") + " mm",
		})
		return
	}

	ratioOverride := 0.0
	if v := strings.TrimSpace(q.Get("ratio")); v != "" {
		parsed, err := strconv.ParseFloat(v, 64)
		if err != nil || parsed < minRatio || parsed > maxRatio {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "参数 ratio 需在 1–12 之间"})
			return
		}
		ratioOverride = parsed
	}

	writeJSON(w, http.StatusOK, Calculate(taper.Code, draw, thick, ratioOverride))
}
