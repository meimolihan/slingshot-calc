# syntax=docker/dockerfile:1.6
# slingshot-calc: 弹弓皮筋裁剪计算器
# 单二进制服务：Go 标准库 + go:embed 内嵌前端，零运行时依赖。
# 前端不需要 Node 构建（web/ 为原生 HTML/CSS/JS，构建时直接内嵌）。

FROM --platform=$BUILDPLATFORM golang:1.23-alpine AS builder
ARG TARGETOS
ARG TARGETARCH
ARG APP_VERSION=1.0.1
ARG GOPROXY=https://goproxy.cn,https://goproxy.io,direct

WORKDIR /src
ENV GOPROXY=${GOPROXY} \
    CGO_ENABLED=0

# 无第三方依赖，无需 go mod download；直接拷贝源码与内嵌前端
COPY go.mod ./
COPY *.go ./
COPY VERSION ./
COPY web ./web

RUN GOOS=${TARGETOS} GOARCH=${TARGETARCH} \
    go build -trimpath \
      -ldflags="-s -w -X main.Version=${APP_VERSION}" \
      -o /out/slingshot-calc .

# ---------- 运行阶段 ----------
FROM alpine:3.21
ARG APP_VERSION=1.0.1

LABEL org.opencontainers.image.title="slingshot-calc" \
      org.opencontainers.image.description="弹弓皮筋裁剪计算器 · 拉距、锥度、厚度与钢珠配套换算" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.source="https://github.com/meimolihan/slingshot-calc" \
      org.opencontainers.image.licenses="MIT"

RUN apk add --no-cache ca-certificates tzdata \
    && adduser -D -H -u 10001 app

ENV TZ=Asia/Shanghai \
    PORT=8080 \
    APP_VERSION=${APP_VERSION}

WORKDIR /app

COPY --from=builder /out/slingshot-calc /usr/local/bin/slingshot-calc

USER app

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/api/health || exit 1

ENTRYPOINT ["/usr/local/bin/slingshot-calc"]
