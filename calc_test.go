package main

import (
	"math"
	"strings"
	"testing"
)

func TestCutLength(t *testing.T) {
	cases := []struct {
		draw, ratio, want float64
	}{
		{80, 5.7, 16.0},
		{60, 6.0, 12.0},
		{110, 5.0, 24.0},
		{100, 5.4, 20.5},
		{0, 5.7, 0},
		{80, 0, 0},
	}
	for _, c := range cases {
		if got := CutLength(c.draw, c.ratio); got != c.want {
			t.Errorf("CutLength(%v, %v) = %v, want %v", c.draw, c.ratio, got, c.want)
		}
	}
}

func TestTiedLength(t *testing.T) {
	// 绑好 = 裁切 − 2cm（两端绑筋各 1cm）
	if got := TiedLength(16); got != 14 {
		t.Errorf("TiedLength(16) = %v, want 14", got)
	}
	if got := TiedLength(0); got != 0 {
		t.Errorf("TiedLength(0) = %v, want 0", got)
	}
	if TieLoss != Allowance {
		t.Errorf("TieLoss(%v) 必须等于 Allowance(%v)，否则绑好 × 拉伸比 算不回拉距", TieLoss, Allowance)
	}
}

// TestTiedIdentity 绑好 × 拉伸比 必须还原出原拉距（或档位典型拉距）。
// 这是「裁切 +2cm、绑好 −2cm」自洽性的核心断言：
// 早期 TieLoss=0.6 时，绑好 12.1 × 5.7 = 69cm，而拉距是 61cm，两列互相验不上。
func TestTiedIdentity(t *testing.T) {
	for _, d := range []float64{55, 61, 62, 77, 80, 89, 102, 112, 120} {
		for _, thick := range []float64{0.45, 0.60, 0.75, 1.00, 1.20} {
			r := RatioOf("2012", thick, 0)
			tied := TiedLength(CutLength(d, r))
			if got := tied * r; math.Abs(got-d) > 1.0 {
				t.Errorf("拉距 %v / %vmm：绑好 %v × 拉伸比 %v = %v，应 ≈ %v", d, thick, tied, r, got, d)
			}
		}
	}
	// 规格表同理：绑好 × 拉伸比 应等于该档位典型拉距
	centerOf := map[string]float64{}
	for _, b := range Bands {
		centerOf[b.Name] = b.Center
	}
	for _, taper := range CalculableTapers() {
		for _, s := range SpecTables[taper] {
			r := RatioOf(taper, s.Thick, 0)
			center := centerOf[s.Band]
			if got := s.Tied * r; math.Abs(got-center) > 1.0 {
				t.Errorf("%s %v %s：绑好 %v × %v = %v，应 ≈ 典型 %v", taper, s.Thick, s.Band, s.Tied, r, got, center)
			}
		}
	}
}

func TestDrawFromCut(t *testing.T) {
	// (16-2) × 5.7 = 79.8
	if got := DrawFromCut(16, 5.7); got != 79.8 {
		t.Errorf("DrawFromCut(16, 5.7) = %v, want 79.8", got)
	}
	if got := DrawFromCut(1, 5.7); got != 0 {
		t.Errorf("DrawFromCut(1, 5.7) = %v, want 0", got)
	}
}

// 档位边界按真实人体范围：短拉 62–80.5 / 中拉 80.5–94.5 / 大拉 ≥94.5
func TestBandOf(t *testing.T) {
	cases := []struct {
		draw float64
		want string
	}{
		{50, "短拉"},
		{75, "短拉"},
		{78, "短拉"},
		{80.4, "短拉"},
		{80.5, "中拉"},
		{85, "中拉"},
		{94.4, "中拉"},
		{94.5, "大拉"},
		{102, "大拉"},
		{117.9, "大拉"},
		{118, "满拉"},
		{140, "满拉"},
		{170, "满拉"},
	}
	for _, c := range cases {
		if got := BandOf(c.draw).Name; got != c.want {
			t.Errorf("BandOf(%v) = %v, want %v", c.draw, got, c.want)
		}
	}
}

// 档位区间必须首尾相连、覆盖滑块的 50–175，且典型值落在区间内
func TestBands(t *testing.T) {
	if len(Bands) != 4 {
		t.Fatalf("档位应为 4 个（短 / 中 / 大 / 满拉），得到 %d", len(Bands))
	}
	if Bands[0].Min > 50 {
		t.Errorf("短拉下界 %v 应覆盖 50cm 滑块范围", Bands[0].Min)
	}
	for i := 1; i < len(Bands); i++ {
		if math.Abs(Bands[i].Min-Bands[i-1].Max) > 1e-9 {
			t.Errorf("档位不连续：%s 上界 %v ≠ %s 下界 %v", Bands[i-1].Name, Bands[i-1].Max, Bands[i].Name, Bands[i].Min)
		}
	}
	if Bands[len(Bands)-1].Max < 175 {
		t.Errorf("满拉上界 %v 应覆盖 175cm", Bands[len(Bands)-1].Max)
	}
	for _, b := range Bands {
		if b.Center < b.Min || b.Center > b.Max {
			t.Errorf("%s 典型拉距 %v 不在 %v–%v 内", b.Name, b.Center, b.Min, b.Max)
		}
	}
}

// 默认值必须是档位典型值、且落在对应档位内（短 77 / 中 89 / 大 112）
func TestDefaultPersonal(t *testing.T) {
	if got := BandOf(DefaultPersonal.Short).Name; got != "短拉" {
		t.Errorf("默认短拉 %v 落在 %s", DefaultPersonal.Short, got)
	}
	if got := BandOf(DefaultPersonal.Mid).Name; got != "中拉" {
		t.Errorf("默认中拉 %v 落在 %s", DefaultPersonal.Mid, got)
	}
	if got := BandOf(DefaultPersonal.Long).Name; got != "大拉" {
		t.Errorf("默认大拉 %v 落在 %s", DefaultPersonal.Long, got)
	}
	// 身高估算以 178cm 为基准，估算值必须等于档位典型值
	p := EstimatePersonal(178)
	if p != DefaultPersonal {
		t.Errorf("EstimatePersonal(178) = %+v, want 与默认典型值一致 %+v", p, DefaultPersonal)
	}
	// 等比缩放：矮个子整体偏低，但四档必须严格递增且不重合
	p140 := EstimatePersonal(140)
	if p140.Short != 61 || p140.Mid != 70 || p140.Long != 88 || p140.Full != 109 {
		t.Errorf("EstimatePersonal(140) = %+v, want 61/70/88/109", p140)
	}
	if !(p140.Short < p140.Mid && p140.Mid < p140.Long && p140.Long < p140.Full) {
		t.Errorf("身高估算四档未严格递增: %+v", p140)
	}
	for h := 120.0; h <= 220; h += 5 {
		e := EstimatePersonal(h)
		if !(e.Short < e.Mid && e.Mid < e.Long && e.Long < e.Full) {
			t.Errorf("身高 %v 估算四档不递增: %+v", h, e)
		}
	}
	if got := EstimatePersonal(0); got != DefaultPersonal {
		t.Errorf("身高 0 应回落默认值，得到 %+v", got)
	}
}

func TestHandOffset(t *testing.T) {
	if got := ForkToHand(78); got != 91 {
		t.Errorf("ForkToHand(78) = %v, want 91", got)
	}
	if got := HandToFork(91); got != 78 {
		t.Errorf("HandToFork(91) = %v, want 78", got)
	}
	if got := HandToFork(10); got != 0 {
		t.Errorf("HandToFork(10) = %v, want 0", got)
	}
}

func TestRatioOf(t *testing.T) {
	if got := RatioOf("2012", 0.60, 0); got != 5.7 {
		t.Errorf("RatioOf(2012, 0.60, 0) = %v, want 5.7", got)
	}
	if got := RatioOf("2012", 0.60, 6.1); got != 6.1 {
		t.Errorf("RatioOf(2012, 0.60, 6.1) override failed: %v", got)
	}
	if got := RatioOf("2012", 1.20, 0); got != 5.0 {
		t.Errorf("RatioOf(2012, 1.20, 0) = %v, want 5.0（厚皮钳在 5 倍下限）", got)
	}
	if got := RatioOf("2012", 2.0, 0); got != 0 {
		t.Errorf("RatioOf(2012, 2.0, 0) = %v, want 0", got)
	}
}

// TestRatioFloor 拉伸比安全区（举一反三的总闸）：
//   - 所有锥度、所有厚度都必须落在 5.0–6.3 倍内，低于 5 倍皮筋静止段松弛，高于 6.3 寿命骤降；
//   - 同锥度内随厚度单调不增（薄皮取高、厚皮取低）；
//   - 80cm + 1.00mm + 2012 必须裁 18cm——旧表按 3.2 倍推出 27cm 是错的：
//     皮筋长 9cm 根本拉不到 80cm，初速低、弹道下垂，还容易被误判成手法问题。
func TestRatioFloor(t *testing.T) {
	if got := CutLength(80, RatioOf("2012", 1.00, 0)); got != 18.0 {
		t.Errorf("80cm/1.00mm/2012 裁切 = %v, want 18.0（80÷5.0+2）", got)
	}
	for _, taper := range CalculableTapers() {
		def, _ := TaperOf(taper)
		rows := RatioTables[taper]
		prev := math.Inf(1)
		for _, r := range rows {
			if r.Ratio < RatioFloor || r.Ratio > RatioCeil {
				t.Errorf("%s %vmm：拉伸比 %v 越出安全区 %v–%v", taper, r.Thick, r.Ratio, RatioFloor, RatioCeil)
			}
			if r.Ratio > prev {
				t.Errorf("%s %vmm：拉伸比 %v 大于上一档 %v，随厚度应单调不增", taper, r.Thick, r.Ratio, prev)
			}
			prev = r.Ratio
		}
		// 宣称区间必须与实际表一致
		lo, hi := rows[0].Ratio, rows[0].Ratio
		for _, r := range rows {
			if r.Ratio < lo {
				lo = r.Ratio
			}
			if r.Ratio > hi {
				hi = r.Ratio
			}
		}
		if def.RatioMin != lo || def.RatioMax != hi {
			t.Errorf("%s 宣称拉伸比区间 %v–%v 与实际表 %v–%v 不符", taper, def.RatioMin, def.RatioMax, lo, hi)
		}
	}
}

func TestBallOf(t *testing.T) {
	if got := BallOf("2012", 0.60, "短拉"); got != "8-8.5珠" {
		t.Errorf("BallOf(0.60, 短拉) = %v, want 8-8.5珠", got)
	}
	if got := BallOf("2012", 1.20, "大拉"); got != "12-12.5珠" {
		t.Errorf("BallOf(1.20, 大拉) = %v, want 12-12.5珠", got)
	}
	if got := BallOf("2012", 2.0, "短拉"); got != "" {
		t.Errorf("BallOf(2.0, 短拉) = %q, want empty", got)
	}
}

func TestClayOf(t *testing.T) {
	cases := []struct {
		steel, want string
	}{
		{"7珠", "9珠"},
		{"8-8.5珠", "10-10.5珠"},
		{"11-11.5珠", "13-13.5珠"},
		{"10.5珠", "12.5珠"},
		{"", ""},
	}
	for _, c := range cases {
		if got := ClayOf(c.steel); got != c.want {
			t.Errorf("ClayOf(%q) = %q, want %q", c.steel, got, c.want)
		}
	}
	// 泥丸规格必须比钢珠大 2mm，且每行都要算得出来
	for _, taper := range CalculableTapers() {
		for _, row := range SpecTables[taper] {
			lo1, hi1, ok1 := ParseBall(row.Ball)
			lo2, hi2, ok2 := ParseBall(ClayOf(row.Ball))
			if !ok1 || !ok2 {
				t.Fatalf("%s 解析失败: 钢珠 %q → 泥丸 %q", taper, row.Ball, ClayOf(row.Ball))
			}
			if lo2-lo1 != ClayOffset || hi2-hi1 != ClayOffset {
				t.Errorf("%s %q 泥丸增量不为 %v: %v→%v / %v→%v", taper, row.Ball, ClayOffset, lo1, lo2, hi1, hi2)
			}
		}
	}
}

// 钢珠规格必须随实际拉距变化：拉距短于档位典型 → 珠号下调，长了 → 上调
func TestBallScaleAt(t *testing.T) {
	if got := BallScaleAt(77, 77); got != 1 {
		t.Errorf("BallScaleAt(77,77) = %v, want 1", got)
	}
	// 62 ÷ 77 的三次方根 ≈ 0.9304
	if got := BallScaleAt(62, 77); math.Abs(got-0.9304) > 0.001 {
		t.Errorf("BallScaleAt(62,77) = %v, want ≈0.9304", got)
	}
	if got := AdjustBall("8-8.5珠", BallScaleAt(62, 77)); got != "7.5-8珠" {
		t.Errorf("62cm 短拉钢珠 = %v, want 7.5-8珠", got)
	}
	// 拉距等于档位典型时不得改动规格
	if got := AdjustBall("8-8.5珠", 1); got != "8-8.5珠" {
		t.Errorf("系数 1 时不应改动: %v", got)
	}
	// 拉距拉长 → 珠号上调
	if got := AdjustBall("8-8.5珠", BallScaleAt(94, 77)); got != "8.5-9珠" {
		t.Errorf("94cm 时钢珠 = %v, want 8.5-9珠", got)
	}
	// 钳制在市售 6–13mm
	if got := AdjustBall("13珠", 1.5); got != "13珠" {
		t.Errorf("超上限应钳到 13珠, 得到 %v", got)
	}
	if got := AdjustBall("6珠", 0.5); got != "6珠" {
		t.Errorf("低于下限应钳到 6珠, 得到 %v", got)
	}
	if got := AdjustBall("", 1); got != "" {
		t.Errorf("空规格应原样返回, 得到 %q", got)
	}
	// 同一档位内，拉距越长珠号不减
	band := BandOf(62)
	for _, taper := range CalculableTapers() {
		prev := 0.0
		for d := band.Min; d <= band.Max; d += 1 {
			lo, _, ok := ParseBall(AdjustBall(BallOf(taper, 0.60, band.Name), BallScaleAt(d, band.Center)))
			if !ok {
				t.Fatalf("%s 拉距 %v 钢珠解析失败", taper, d)
			}
			if lo < prev {
				t.Errorf("%s 拉距 %v：钢珠 %v 小于前一个 %v", taper, d, lo, prev)
			}
			prev = lo
		}
	}
}

func TestCalculate(t *testing.T) {
	res := Calculate("2012", 80, 0.60, 0)
	if res.Band != "短拉" {
		t.Errorf("Band = %v, want 短拉", res.Band)
	}
	if res.Cut != 16.0 {
		t.Errorf("Cut = %v, want 16.0", res.Cut)
	}
	if res.Tied != 14.0 {
		t.Errorf("Tied = %v, want 14.0（16 − 2）", res.Tied)
	}
	if res.Rec != 15.5 {
		t.Errorf("Rec = %v, want 15.5（77 ÷ 5.7 + 2）", res.Rec)
	}
	if res.Delta != 0.5 {
		t.Errorf("Delta = %v, want 0.5", res.Delta)
	}
	if len(res.Rows) != len(RatioTables["2012"]) {
		t.Errorf("Rows = %d, want %d", len(res.Rows), len(RatioTables["2012"]))
	}
	// 覆盖拉伸比后裁剪长度应变化
	res2 := Calculate("2012", 80, 0.60, 6.0)
	if res2.Cut != 15.3 {
		t.Errorf("override Cut = %v, want 15.3", res2.Cut)
	}
}

func TestTables(t *testing.T) {
	codes := CalculableTapers()
	if len(codes) != 4 {
		t.Errorf("可算锥度应为 4 个（2012 / 2010 / 2513 / 2515），得到 %v", codes)
	}
	for _, taper := range codes {
		ratios := RatioTables[taper]
		specs := SpecTables[taper]
		if len(ratios) != 12 {
			t.Errorf("%s 拉伸比表长度 = %d, want 12", taper, len(ratios))
		}
		if len(specs) != 48 {
			t.Errorf("%s 规格表长度 = %d, want 48（12 厚度 × 4 档位）", taper, len(specs))
		}
		// 每个厚度都应有四档
		for _, r := range ratios {
			for _, band := range Bands {
				if SpecOf(taper, r.Thick, band.Name) == nil {
					t.Errorf("%s 缺少规格行: 厚度 %v 档位 %v", taper, r.Thick, band.Name)
				}
			}
		}
		// 拉伸比应随厚度递减（不严格，允许持平）
		for i := 1; i < len(ratios); i++ {
			if ratios[i].Ratio > ratios[i-1].Ratio {
				t.Errorf("%s 拉伸比未随厚度递减: %v 之后出现 %v", taper, ratios[i-1], ratios[i])
			}
		}
		// 规格表：锥度一致、绑好长度正确、推荐裁切与拉伸比自洽
		for _, s := range specs {
			if s.Taper != taper {
				t.Errorf("规格行锥度错位: 表中为 %s，实际写作 %s", taper, s.Taper)
			}
			if got := s.Cut - s.Tied; math.Abs(got-TieLoss) > 0.051 {
				t.Errorf("%s %v %s 绑好长度不符: cut %v / tied %v，差值 %v 应接近 %v", taper, s.Thick, s.Band, s.Cut, s.Tied, got, TieLoss)
			}
			band := BandOf((s.DrawMin + s.DrawMax) / 2)
			ratio := RatioOf(taper, s.Thick, 0)
			want := Round1(band.Center/ratio + Allowance)
			if math.Abs(s.Cut-want) > 0.051 {
				t.Errorf("%s %v %s 推荐裁切 %v 与公式值 %v 不符", taper, s.Thick, s.Band, s.Cut, want)
			}
			if s.DrawMin != band.Min || s.DrawMax != band.Max {
				t.Errorf("%s %v %s 区间 %v–%v 与档位定义 %v–%v 不符", taper, s.Thick, s.Band, s.DrawMin, s.DrawMax, band.Min, band.Max)
			}
		}
		// 同档位内，钢珠随厚度单调不减
		for _, band := range Bands {
			prev := 0.0
			for _, r := range ratios {
				lo, _, ok := ParseBall(BallOf(taper, r.Thick, band.Name))
				if !ok {
					t.Fatalf("%s %v %s 钢珠解析失败", taper, r.Thick, band.Name)
				}
				if lo < prev {
					t.Errorf("%s %s 钢珠随厚度回落: %v 之后出现 %v", taper, band.Name, prev, lo)
				}
				prev = lo
			}
		}
	}
}

func TestTaperOf(t *testing.T) {
	if def, ok := TaperOf(""); !ok || def.Code != DefaultTaper {
		t.Errorf("空锥度应回落到 %s，得到 %v / %v", DefaultTaper, def.Code, ok)
	}
	for _, code := range []string{"2012", "2010", "2513", "2515"} {
		if def, ok := TaperOf(code); !ok || def.Code != code {
			t.Errorf("TaperOf(%q) = %v / %v, want ok", code, def.Code, ok)
		}
	}
	// 每个可算锥度都必须同时具备拉伸比表、钢珠表与规格表
	for _, code := range CalculableTapers() {
		if len(RatioTables[code]) != 12 {
			t.Errorf("%s 拉伸比表缺失或长度不对：%d", code, len(RatioTables[code]))
		}
		if len(SpecTables[code]) != 48 {
			t.Errorf("%s 规格表长度 = %d, want 48", code, len(SpecTables[code]))
		}
		for bi := 0; bi < len(Bands); bi++ {
			if len(Balls[code][bi]) != 12 {
				t.Errorf("%s 第 %d 档钢珠表长度 = %d, want 12", code, bi, len(Balls[code][bi]))
			}
		}
	}
	// 1810 / 直条 只作速查，不给成套数据
	if _, ok := TaperOf("1810"); ok {
		t.Errorf("1810 不应被标记为可计算锥度")
	}
	if _, ok := TaperOf("9999"); ok {
		t.Errorf("未知锥度应返回 false")
	}
}

// 2010 与 2513 的整套数据：需与 2012 / 2515 保持单调关系
func TestTaper2010(t *testing.T) {
	def, ok := TaperOf("2010")
	if !ok {
		t.Fatal("2010 应可计算")
	}
	if def.Wide != 20 || def.Narrow != 10 {
		t.Errorf("2010 尺寸应为 20 → 10，得到 %v → %v", def.Wide, def.Narrow)
	}
	if math.Abs(def.AreaFactor-0.9375) > 0.005 {
		t.Errorf("2010 截面积系数 = %v, want ≈0.9375（15/16）", def.AreaFactor)
	}
	for _, r := range RatioTables["2012"] {
		r10 := RatioOf("2010", r.Thick, 0)
		// 截面积更小 → 拉伸比更高，但受安全区上限 6.3 约束不得越界
		if r10 <= r.Ratio {
			t.Errorf("厚度 %v：2010 拉伸比 %v 应高于 2012 的 %v", r.Thick, r10, r.Ratio)
		}
		if r10 < def.RatioMin || r10 > def.RatioMax {
			t.Errorf("厚度 %v：2010 拉伸比 %v 越界（宣称 %v–%v）", r.Thick, r10, def.RatioMin, def.RatioMax)
		}
	}
	// 同厚度同档位：2010 裁切不更长、钢珠更小
	for _, band := range Bands {
		for _, r := range RatioTables["2012"] {
			c10 := SpecOf("2010", r.Thick, band.Name).Cut
			c12 := SpecOf("2012", r.Thick, band.Name).Cut
			if c10 > c12 {
				t.Errorf("%v %s：2010 裁切 %v 不应长于 2012 的 %v", r.Thick, band.Name, c10, c12)
			}
			if c10 >= c12 {
				t.Errorf("%v %s：2010 裁切 %v 应短于 2012 的 %v", r.Thick, band.Name, c10, c12)
			}
			lo10, _, ok1 := ParseBall(BallOf("2010", r.Thick, band.Name))
			lo12, _, ok2 := ParseBall(BallOf("2012", r.Thick, band.Name))
			if !ok1 || !ok2 {
				t.Fatalf("%v %s 钢珠解析失败", r.Thick, band.Name)
			}
			if lo10 > lo12 {
				t.Errorf("%v %s：2010 钢珠起档 %v 应不大于 2012 的 %v", r.Thick, band.Name, lo10, lo12)
			}
		}
	}
	// 80cm + 0.60mm 短拉：拉伸比 5.9 → 80/5.9 + 2 = 15.6cm
	res := Calculate("2010", 80, 0.60, 0)
	if res.Ratio != 5.9 || res.Cut != 15.6 {
		t.Errorf("2010 80cm/0.60：ratio = %v, cut = %v, want 5.9 / 15.6", res.Ratio, res.Cut)
	}
}

func TestTaper2513(t *testing.T) {
	def, ok := TaperOf("2513")
	if !ok {
		t.Fatal("2513 应可计算")
	}
	if def.Wide != 25 || def.Narrow != 13 {
		t.Errorf("2513 尺寸应为 25 → 13，得到 %v → %v", def.Wide, def.Narrow)
	}
	if math.Abs(def.AreaFactor-1.1875) > 0.005 {
		t.Errorf("2513 截面积系数 = %v, want ≈1.1875（19/16）", def.AreaFactor)
	}
	for _, r := range RatioTables["2012"] {
		r13 := RatioOf("2513", r.Thick, 0)
		r15 := RatioOf("2515", r.Thick, 0)
		// 截面积介于 2012 与 2515 之间 → 拉伸比夹在两者之间；
		// 厚档三方都钳到 5.0 下限时允许相等（见 TestRatioFloor 的说明）
		if r13 > r.Ratio || r13 < r15 {
			t.Errorf("厚度 %v：2513 拉伸比 %v 应落在 2515 的 %v 与 2012 的 %v 之间", r.Thick, r13, r15, r.Ratio)
		}
		if r13 < def.RatioMin || r13 > def.RatioMax {
			t.Errorf("厚度 %v：2513 拉伸比 %v 超出宣称区间 %v–%v", r.Thick, r13, def.RatioMin, def.RatioMax)
		}
	}
	// 同厚度同档位：2013 裁切不短于 2012、不长于 2515；钢珠介于两者之间
	for _, band := range Bands {
		for _, r := range RatioTables["2012"] {
			c12 := SpecOf("2012", r.Thick, band.Name).Cut
			c13 := SpecOf("2513", r.Thick, band.Name).Cut
			c15 := SpecOf("2515", r.Thick, band.Name).Cut
			if !(c12 <= c13 && c13 <= c15) {
				t.Errorf("%v %s：裁切 2012 %v ≤ 2513 %v ≤ 2515 %v 不成立", r.Thick, band.Name, c12, c13, c15)
			}
			lo12, _, _ := ParseBall(BallOf("2012", r.Thick, band.Name))
			lo13, _, _ := ParseBall(BallOf("2513", r.Thick, band.Name))
			lo15, _, _ := ParseBall(BallOf("2515", r.Thick, band.Name))
			if lo13 < lo12 || lo13 > lo15 {
				t.Errorf("%v %s：2513 钢珠起档 %v 应落在 2012 的 %v 与 2515 的 %v 之间", r.Thick, band.Name, lo13, lo12, lo15)
			}
		}
	}
	// 80cm + 0.60mm 短拉：拉伸比 5.3 → 80/5.3 + 2 = 17.1cm
	res := Calculate("2513", 80, 0.60, 0)
	if res.Ratio != 5.3 || res.Cut != 17.1 {
		t.Errorf("2513 80cm/0.60：ratio = %v, cut = %v, want 5.3 / 17.1", res.Ratio, res.Cut)
	}
}

func TestTaper2515(t *testing.T) {
	def, ok := TaperOf("2515")
	if !ok {
		t.Fatal("2515 应可计算")
	}
	if def.Wide != 25 || def.Narrow != 15 {
		t.Errorf("2515 尺寸应为 25 → 15，得到 %v → %v", def.Wide, def.Narrow)
	}

	// 同厚度下 2515 的拉伸比不得高于 2012（截面积更大，同拉力需更长皮筋）；
	// 厚档双方都贴 5.0 下限时相等，这是安全区约束的结果，不是漏改
	for _, r := range RatioTables["2012"] {
		r2515 := RatioOf("2515", r.Thick, 0)
		if r2515 <= 0 || r2515 > r.Ratio {
			t.Errorf("厚度 %v：2515 拉伸比 %v 应不高于 2012 的 %v", r.Thick, r2515, r.Ratio)
		}
		if r2515 < def.RatioMin || r2515 > def.RatioMax {
			t.Errorf("厚度 %v：2515 拉伸比 %v 超出宣称区间 %v–%v", r.Thick, r2515, def.RatioMin, def.RatioMax)
		}
	}

	// 同厚度同档位下，2515 的钢珠不应小于 2012
	for _, band := range Bands {
		for _, r := range RatioTables["2012"] {
			lo12, _, ok1 := ParseBall(BallOf("2012", r.Thick, band.Name))
			lo15, _, ok2 := ParseBall(BallOf("2515", r.Thick, band.Name))
			if !ok1 || !ok2 {
				t.Fatalf("%v %s 钢珠解析失败", r.Thick, band.Name)
			}
			if lo15 < lo12 {
				t.Errorf("%v %s：2515 钢珠起档 %v 小于 2012 的 %v", r.Thick, band.Name, lo15, lo12)
			}
		}
	}

	// 同厚度同档位下，2515 裁切不得短于 2012（拉伸比不更高）；
	// 厚档双方都贴 5.0 下限时裁切相等
	for _, band := range Bands {
		for _, r := range RatioTables["2012"] {
			s12 := SpecOf("2012", r.Thick, band.Name)
			s15 := SpecOf("2515", r.Thick, band.Name)
			if s15.Cut < s12.Cut {
				t.Errorf("%v %s：2515 裁切 %v 不应短于 2012 的 %v", r.Thick, band.Name, s15.Cut, s12.Cut)
			}
		}
	}

	// 80cm + 0.60mm 短拉：2515 拉伸比 5.1 → 裁 17.7cm
	res := Calculate("2515", 80, 0.60, 0)
	if res.Taper != "2515" {
		t.Errorf("Taper = %v, want 2515", res.Taper)
	}
	if res.Ratio != 5.1 || res.Cut != 17.7 {
		t.Errorf("2515 80cm/0.60：ratio = %v, cut = %v, want 5.1 / 17.7", res.Ratio, res.Cut)
	}
	if res.Ball != "9珠" || res.BallClay != "11珠" {
		t.Errorf("2515 80cm/0.60 短拉：钢珠 %v / 泥丸 %v, want 9珠 / 11珠", res.Ball, res.BallClay)
	}
	// 同条件下 2012 应更短
	res12 := Calculate("2012", 80, 0.60, 0)
	if res12.Cut >= res.Cut {
		t.Errorf("2012 裁切 %v 应短于 2515 的 %v", res12.Cut, res.Cut)
	}
}

// 满拉档：区间衔接大拉上界、典型值 139、钢珠比大拉大一档、裁切更长
func TestBandFull(t *testing.T) {
	full := Bands[len(Bands)-1]
	if full.Name != "满拉" {
		t.Fatalf("最后一档应为满拉，得到 %s", full.Name)
	}
	if full.Min != 118 {
		t.Errorf("满拉下界 = %v, want 118（接大拉上界）", full.Min)
	}
	if full.Center != 139 {
		t.Errorf("满拉典型值 = %v, want 139", full.Center)
	}
	if !strings.Contains(full.Anchor, "完全展开") {
		t.Errorf("满拉锚点应写明双臂完全展开，得到 %q", full.Anchor)
	}
	// 钢珠：满拉 = 大拉 + 0.5mm（落到 0.5 档、钳制 6–13mm）
	for _, code := range CalculableTapers() {
		big := Balls[code][2]
		f := Balls[code][3]
		for i := range big {
			want := ShiftBall(big[i], 0.5)
			if f[i] != want {
				t.Errorf("%s 第 %d 厚度：满拉钢珠 %q ≠ 大拉 %q +0.5 应为 %q", code, i, f[i], big[i], want)
			}
			// 提升幅度不超过 0.5mm（顶部被 13mm 钳制时允许持平）
			lo1, _, _ := ParseBall(big[i])
			lo2, _, ok := ParseBall(f[i])
			if ok && (lo2 < lo1 || lo2-lo1 > 0.51) {
				t.Errorf("%s %v：满拉钢珠 %v 相对大拉 %v 增量异常", code, big[i], lo2, lo1)
			}
		}
	}
	// 同厚度、同拉距：满拉推荐裁切必长于大拉
	for _, code := range CalculableTapers() {
		for _, r := range RatioTables[code] {
			d := SpecOf(code, r.Thick, "满拉").Cut - SpecOf(code, r.Thick, "大拉").Cut
			if d <= 0 {
				t.Errorf("%s %v：满拉裁切应长于大拉，差 %v", code, r.Thick, d)
			}
		}
	}
	// 满拉按它的典型值算时，裁切要等于表里的推荐值
	res := Calculate("2012", 139, 0.60, 0)
	if res.Band != "满拉" {
		t.Errorf("139cm 应判为满拉，得到 %s", res.Band)
	}
	if res.Cut != res.Rec {
		t.Errorf("按典型 139cm 算出的裁切 %v 应等于推荐 %v", res.Cut, res.Rec)
	}
	if res.RecTied*res.Ratio < 138 || res.RecTied*res.Ratio > 140 {
		t.Errorf("满拉绑好 %v × 拉伸比 %v 应 ≈ 139cm", res.RecTied, res.Ratio)
	}
}
