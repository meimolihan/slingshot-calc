package main

import (
	"math"
	"strconv"
	"strings"
)

const (
	// Allowance 裁剪长度公式中的预留量：两端绑筋各折回 1cm，共 2cm
	Allowance = 2.0
	// TieLoss 绑好后长度相对裁切长度的减少量（裁切 − 绑好）。
	// 必须等于 Allowance：被绑筋缠住的两端不参与拉伸，所以
	//   绑好 = 裁切 − 2cm = 拉距 ÷ 拉伸比
	// 由此 绑好 × 拉伸比 = 拉距 恒成立（见 TestTiedIdentity）。
	// 早期误取 0.6cm，会让「绑好 × 拉伸比」算不回原拉距，表中两列无法互验。
	TieLoss = Allowance
	// ClayOffset 泥丸规格相对钢珠的增量（mm）
	// 泥丸密度约为钢的 1/3，同体积偏轻、同拉力下初速偏高但存速差，
	// 实际配置普遍比钢珠大 1–2mm，这里取常用的 +2mm。
	ClayOffset = 2.0
	// HandOffset 撑头→皮兜 与 手到手 的口径差（cm）
	// 拉距的工程口径是撑头（弓眼）到皮兜的拉伸长度；
	// 用卷尺量两手指尖时，还要加上弓门深度与手掌、皮兜的占用，约 13cm。
	HandOffset = 13.0
	// RatioFloor / RatioCeil 拉伸比安全区（倍）。
	// 5.0：Indian Slingshot「safe 5×–6×」下沿，也是 SimpleShot 的 5:1 下料基准；
	//      再往下皮筋静止段就开始松弛，出速与一致性一起掉。
	// 6.3：1688「B 配方竞技版 6.3–6.8」的下沿，取它而不到 6.8 是给绑筋与温升留余量。
	RatioFloor = 5.0
	RatioCeil  = 6.3
	// DefaultTaper 默认锥度
	DefaultTaper = "2012"
)

// Personal 三档拉距（撑头→皮兜）。
// 这是使用者自己的三个值，由前端「我的三档拉距」面板填写；
// 默认值只放各档位的典型值（与 Bands 的 Center 一致），是成人平均参考，
// 不代表任何具体个人——每个人的臂展与锚点不同，务必以自己量的为准。
type Personal struct {
	Short float64 `json:"short"`
	Mid   float64 `json:"mid"`
	Long  float64 `json:"long"`
	Full  float64 `json:"full"`
}

// DefaultPersonal 四档默认值 = 档位典型值（短 77 / 中 89 / 大 112 / 满 139），通用参考值
var DefaultPersonal = Personal{Short: 77, Mid: 89, Long: 112, Full: 139}

// PersonalRefHeight 档位典型拉距（77 / 89 / 112 / 139）所对应的成人身高。
// 拉距随臂展等比变化，臂展 ≈ 身高，所以各档系数都写成「典型值 ÷ 178」，
// 这样 178cm 的人估算出来的正好是 77 / 89 / 112 / 139，与档位典型值自洽。
const PersonalRefHeight = 178.0

// PersonalFactors 以身高估算各档拉距的系数（成人臂展≈身高，实测 ±5cm）
var PersonalFactors = map[string]float64{
	"short": 77.0 / PersonalRefHeight,  // ≈ 0.4326
	"mid":   89.0 / PersonalRefHeight,  // 0.5000
	"long":  112.0 / PersonalRefHeight, // ≈ 0.6292
	"full":  139.0 / PersonalRefHeight, // ≈ 0.7809
}

// EstimatePersonal 由身高估算各档拉距。
// 结果只做等比缩放，并保证短 < 中 < 大 < 满拉；档位名不在此处判定——
// 档位区间（50–80.5 / 80.5–94.5 / 94.5–118 / ≥118）是按成人标定的绝对值，
// 身材明显偏小时各档会整体低于同名区间，这是真实情况，由前端提示，不硬拽进区间。
func EstimatePersonal(height float64) Personal {
	if height <= 0 {
		return DefaultPersonal
	}
	short := math.Round(height * PersonalFactors["short"])
	mid := math.Round(height * PersonalFactors["mid"])
	long := math.Round(height * PersonalFactors["long"])
	full := math.Round(height * PersonalFactors["full"])
	if mid <= short {
		mid = short + 1
	}
	if long <= mid {
		long = mid + 1
	}
	if full <= long {
		full = long + 1
	}
	return Personal{Short: short, Mid: mid, Long: long, Full: full}
}

// RatioRow 皮筋厚度与参考拉伸比
type RatioRow struct {
	Thick float64 `json:"thick"`
	Ratio float64 `json:"ratio"`
}

// SpecRow 规格对照表的一行
type SpecRow struct {
	Thick   float64 `json:"thick"`
	Band    string  `json:"band"`
	Taper   string  `json:"taper"`
	Cut     float64 `json:"cut"`
	Tied    float64 `json:"tied"`
	DrawMin float64 `json:"drawMin"`
	DrawMax float64 `json:"drawMax"`
	Ball    string  `json:"ball"`
}

// TaperDef 锥度定义
type TaperDef struct {
	Code       string  `json:"code"`
	Wide       float64 `json:"wide"`       // 宽端宽度 mm
	Narrow     float64 `json:"narrow"`     // 窄端宽度 mm
	AreaFactor float64 `json:"areaFactor"` // 平均宽度相对 2012 的倍数（拉力系数）
	RatioMin   float64 `json:"ratioMin"`   // 建议拉伸比下限
	RatioMax   float64 `json:"ratioMax"`   // 建议拉伸比上限
	Note       string  `json:"note"`
	Calculated bool    `json:"calculated"` // true 表示有成套数据，可切换使用
}

// BandDef 拉距档位定义。区间按「撑头→皮兜」口径：
// 短拉 50–80.5、中拉 80.5–94.5、大拉 94.5–118、满拉 ≥118，对应手到手约 +13cm。
type BandDef struct {
	Name   string  `json:"name"`
	Min    float64 `json:"min"`
	Max    float64 `json:"max"`
	Center float64 `json:"center"` // 典型拉距，用于推算推荐裁切
	Anchor string  `json:"anchor"` // 后手锚点
	Desc   string  `json:"desc"`
}

// Tapers 全部锥度。Calculated 为 true 的四个（2010 / 2012 / 2513 / 2515）有成套数据可切换，
// 其余仅作速查参考，避免未经验证的组合给出误导性数值。
// AreaFactor = 平均宽度 ÷ 16（2012 的平均宽），即同厚度下的截面积倍数，也就是拉力倍数。
var Tapers = []TaperDef{
	{"2012", 20, 12, 1.00, 5.0, 6.2, "通用锥度，拉力与寿命均衡，数据最完整", true},
	{"2010", 20, 10, 0.94, 5.2, 6.3, "窄端更细，截面积小 6%，同厚度略短裁切、初速更高", true},
	{"2513", 25, 13, 1.19, 5.0, 5.8, "宽端 25 / 窄端 13，截面积约 1.19 倍，配大珠与大拉", true},
	{"2515", 25, 15, 1.25, 5.0, 5.6, "加宽锥度，同厚度截面积 +25%，同拉力需更长皮筋", true},
	{"1810", 18, 10, 0.88, 0, 0, "轻量锥度，适合薄皮筋与小珠", false},
	{"直条", 20, 20, 1.25, 0, 0, "无锥度，耐用但初速低", false},
}

// RatioTables 各锥度的参考拉伸比：随厚度增加而下降，全部落在安全区 5.0–6.3 倍内。
//
// 依据（三家独立口径，交集就是 5–6 倍）：
//   - Indian Slingshot《Rubber Band Thickness / Taper / Ammo Guide》：短拉 5.0×、中拉 5.5×、
//     蝶式 6.0×，并明确「safe 5×–6×」；
//   - 1688 扁皮筋卷材标称：AA 暴力黄 5.5–6.2 倍、B 配方竞技版 6.3–6.8 倍；
//   - SimpleShot 下料基准 5:1（Calculator Academy 同口径）。
//
// 取值规则：以 2012 为基准，从 6.2 起随厚度递减到下限 5.0——薄皮延展好、可取靠近上限，
// 厚皮内应力大、必须往 5.0 靠。5.0 是硬下限：低于 5 倍皮筋在静止段就开始松弛，
// 出速掉、回弹拖沓、弹道随室温飘，表里任何锥度都不再下探（见 TestRatioFloor）。
//
// 锥度之间怎么换算：截面积每 +0.01，拉伸比 −0.024（沿用旧锚点 2515 +0.25 → −0.60），
// 即 2010 = 2012+0.15、2513 = 2012−0.45、2515 = 2012−0.60，再统一钳到 [5.0, 6.3]。
// 物理含义是「同一档位拉到相近拉力」：截面积大了，就得用更低形变、也就是更长的
// 皮筋把拉力拉回同一水平。副作用要说清：厚度 ≥0.90mm 时 2012 本身已贴 5.0 下限，
// 宽锥度无法再往下走，四种锥度的裁切会收敛到同一值——这时该减薄，而不是继续加长。
var RatioTables = map[string][]RatioRow{
	"2012": {
		{0.45, 6.2},
		{0.50, 6.0},
		{0.55, 5.8},
		{0.60, 5.7},
		{0.65, 5.5},
		{0.70, 5.4},
		{0.75, 5.2},
		{0.80, 5.1},
		{0.90, 5.0},
		{1.00, 5.0},
		{1.10, 5.0},
		{1.20, 5.0},
	},
	// 2010：2012 + 0.15，薄档顶到 B 配方下限 6.3
	"2010": {
		{0.45, 6.3},
		{0.50, 6.2},
		{0.55, 6.0},
		{0.60, 5.9},
		{0.65, 5.7},
		{0.70, 5.6},
		{0.75, 5.4},
		{0.80, 5.3},
		{0.90, 5.2},
		{1.00, 5.2},
		{1.10, 5.2},
		{1.20, 5.2},
	},
	// 2513：2012 − 0.45，0.70 起钳到 5.0 下限
	"2513": {
		{0.45, 5.8},
		{0.50, 5.6},
		{0.55, 5.4},
		{0.60, 5.3},
		{0.65, 5.1},
		{0.70, 5.0},
		{0.75, 5.0},
		{0.80, 5.0},
		{0.90, 5.0},
		{1.00, 5.0},
		{1.10, 5.0},
		{1.20, 5.0},
	},
	// 2515：2012 − 0.60，0.65 起钳到 5.0 下限
	"2515": {
		{0.45, 5.6},
		{0.50, 5.4},
		{0.55, 5.2},
		{0.60, 5.1},
		{0.65, 5.0},
		{0.70, 5.0},
		{0.75, 5.0},
		{0.80, 5.0},
		{0.90, 5.0},
		{1.00, 5.0},
		{1.10, 5.0},
		{1.20, 5.0},
	},
}

// Bands 拉距档位：短拉 / 中拉 / 大拉
var Bands = []BandDef{
	{"短拉", 50, 80.5, 77, "皮兜贴颧骨 / 嘴角", "行程短、出速快，后手靠面部骨骼定位最稳，适合快速连射与 15m 内"},
	{"中拉", 80.5, 94.5, 89, "皮兜过耳后（乳突）", "威力与精度最平衡，竞技与狩猎主流，新手建议从中拉入门"},
	{"大拉", 94.5, 118, 112, "皮兜拉至肩后 / 手臂近伸直", "加速行程长、初速高，对背肌与动作一致性要求高，皮筋消耗更快"},
	{"满拉", 118, 175, 139, "双臂完全展开、后手不靠位（悬空）", "前手后手都伸直、无骨骼靠位，行程与初速上限最高；皮筋长期贴极限、寿命最短，精度最依赖动作一致性"},
}

// Balls 各锥度推荐的钢珠规格：外层按档位（短 / 中 / 大 / 满拉），
// 内层顺序与 RatioTables 的厚度一一对应。这里只写前 3 档，
// 满拉一档在 init 里按「大拉 + 0.5mm」自动派生（见 deriveFullBalls）。
// 依据「钢珠优先」原则：同一档位下，厚度每增加 0.05–0.1mm，钢珠约增大 0.5mm；
// 截面积每差一档（约 5–6%）钢珠整体挪 0.5mm：2010 = 2012 − 0.5、2513 = 2515 − 0.5。
// 2010 的 7mm 已是常用下限，薄档不再往下取。
var Balls = map[string][][]string{
	"2012": {
		// 短拉
		{"7珠", "7.5珠", "7.5-8珠", "8-8.5珠", "8.5珠", "8.5-9珠", "9珠", "9-9.5珠", "9.5珠", "10珠", "10.5珠", "11珠"},
		// 中拉
		{"7.5珠", "8珠", "8珠", "8.5-9珠", "9珠", "9.5珠", "9.5-10珠", "10珠", "10.5珠", "10.5-11珠", "11珠", "11.5珠"},
		// 大拉
		{"8珠", "8.5珠", "9珠", "9.5珠", "9.5-10珠", "10珠", "10.5珠", "11珠", "11珠", "11.5珠", "12珠", "12-12.5珠"},
	},
	"2010": {
		// 短拉
		{"7珠", "7珠", "7-7.5珠", "7.5-8珠", "8珠", "8-8.5珠", "8.5珠", "8.5-9珠", "9珠", "9.5珠", "10珠", "10.5珠"},
		// 中拉
		{"7珠", "7.5珠", "7.5珠", "8珠", "8.5珠", "9珠", "9-9.5珠", "9.5珠", "10珠", "10珠", "10.5珠", "11珠"},
		// 大拉
		{"7.5珠", "8珠", "8.5珠", "9珠", "9-9.5珠", "9.5珠", "10珠", "10.5珠", "10.5珠", "11珠", "11.5珠", "11.5-12珠"},
	},
	"2513": {
		// 短拉
		{"7-7.5珠", "7.5-8珠", "8-8.5珠", "8.5珠", "9珠", "9-9.5珠", "9.5珠", "9.5-10珠", "10-10.5珠", "10.5-11珠", "11-11.5珠", "11.5珠"},
		// 中拉
		{"7.5珠", "8-8.5珠", "8.5珠", "9珠", "9.5珠", "9.5珠", "10珠", "10-10.5珠", "10.5-11珠", "11-11.5珠", "11.5珠", "11.5-12珠"},
		// 大拉
		{"8-8.5珠", "9珠", "9.5珠", "10珠", "10.5珠", "10.5-11珠", "11珠", "11-11.5珠", "11.5珠", "11.5-12珠", "12珠", "12.5珠"},
	},
	"2515": {
		// 短拉
		{"7.5-8珠", "8-8.5珠", "8.5-9珠", "9珠", "9.5珠", "9.5-10珠", "10珠", "10-10.5珠", "10.5-11珠", "11-11.5珠", "11.5-12珠", "12珠"},
		// 中拉
		{"8珠", "8.5-9珠", "9珠", "9.5珠", "10珠", "10珠", "10.5珠", "10.5-11珠", "11-11.5珠", "11.5-12珠", "12珠", "12-12.5珠"},
		// 大拉
		{"8.5-9珠", "9.5珠", "10珠", "10.5珠", "11珠", "11-11.5珠", "11.5珠", "11.5-12珠", "12珠", "12-12.5珠", "12.5珠", "13珠"},
	},
}

// ShiftBall 整体平移钢珠规格（mm），落到 0.5mm 档并限制在 6–13mm
func ShiftBall(label string, delta float64) string {
	lo, hi, ok := ParseBall(label)
	if !ok {
		return label
	}
	q := func(v float64) float64 {
		v = math.Round(v*2) / 2
		if v < 6 {
			v = 6
		}
		if v > 13 {
			v = 13
		}
		return v
	}
	return BallLabel(q(lo+delta), q(hi+delta))
}

// deriveFullBalls 补齐「满拉」一档的钢珠表：大拉 + 0.5mm。
// 满拉典型 139 对大拉典型 112，(139/112)^(1/3) ≈ 1.07，珠径约 +0.5mm，
// 与珠径 ∝ 拉距^(1/3) 的修正口径一致，所以不再手写 4 张表。
func deriveFullBalls() {
	for code, rows := range Balls {
		if len(rows) != len(Bands)-1 {
			continue
		}
		full := make([]string, len(rows[len(rows)-1]))
		for i, b := range rows[len(rows)-1] {
			full[i] = ShiftBall(b, 0.5)
		}
		Balls[code] = append(rows, full)
	}
}

// SpecTables 各锥度的规格对照表（每锥度 48 组 = 12 个厚度 × 4 个档位）。
// 推荐裁切由「档位典型拉距 ÷ 该厚度拉伸比 + 2cm」推导，与拉伸比表严格自洽：
// 典型拉距 短 77 / 中 89 / 大 112 / 满 139 cm，0.60mm 2012 对应 15.5 / 17.6 / 21.6 / 26.4 cm。
var SpecTables = map[string][]SpecRow{}

func init() {
	deriveFullBalls()
	for _, def := range Tapers {
		if !def.Calculated {
			continue
		}
		ratios := RatioTables[def.Code]
		balls := Balls[def.Code]
		rows := make([]SpecRow, 0, len(ratios)*len(Bands))
		for i, r := range ratios {
			for bi, b := range Bands {
				cut := Round1(b.Center/r.Ratio + Allowance)
				rows = append(rows, SpecRow{
					Thick:   r.Thick,
					Band:    b.Name,
					Taper:   def.Code,
					Cut:     cut,
					Tied:    Round1(cut - TieLoss),
					DrawMin: b.Min,
					DrawMax: b.Max,
					Ball:    balls[bi][i],
				})
			}
		}
		SpecTables[def.Code] = rows
	}
}

// CalculableTapers 返回所有有成套数据、可切换的锥度代号，顺序与 Tapers 一致
func CalculableTapers() []string {
	codes := make([]string, 0, len(Tapers))
	for _, def := range Tapers {
		if def.Calculated {
			codes = append(codes, def.Code)
		}
	}
	return codes
}

// Round1 四舍五入保留一位小数
func Round1(v float64) float64 {
	return math.Round(v*10) / 10
}

// TaperOf 按代号查锥度；空串返回默认锥度，不支持的锥度返回 false
func TaperOf(code string) (TaperDef, bool) {
	c := strings.TrimSpace(code)
	if c == "" {
		c = DefaultTaper
	}
	for _, t := range Tapers {
		if t.Code == c {
			return t, t.Calculated
		}
	}
	return TaperDef{}, false
}

// RatioRows 取某锥度的拉伸比表
func RatioRows(taper string) []RatioRow {
	return RatioTables[taper]
}

// SpecRows 取某锥度的规格表
func SpecRows(taper string) []SpecRow {
	return SpecTables[taper]
}

// RatioOf 取某锥度、某厚度的拉伸比；override > 0 时优先采用实测值
func RatioOf(taper string, thick, override float64) float64 {
	if override > 0 {
		return override
	}
	for _, row := range RatioTables[taper] {
		if math.Abs(row.Thick-thick) < 1e-9 {
			return row.Ratio
		}
	}
	return 0
}

// CutLength 裁剪长度 = 拉距 ÷ 拉伸比 + 2cm
func CutLength(draw, ratio float64) float64 {
	if ratio <= 0 || draw <= 0 {
		return 0
	}
	return Round1(draw/ratio + Allowance)
}

// TiedLength 绑好后长度 = 裁切长度 − 绑筋预留 2cm（两端各 1cm 不参与拉伸）
// 与 DrawFromCut 互逆：TiedLength(CutLength(d, r)) × r ≈ d
func TiedLength(cut float64) float64 {
	if cut <= 0 {
		return 0
	}
	return Round1(cut - TieLoss)
}

// DrawFromCut 由皮筋长度反推可用拉距：拉距 = (长度 − 2) × 拉伸比
func DrawFromCut(cut, ratio float64) float64 {
	if ratio <= 0 || cut <= Allowance {
		return 0
	}
	return Round1((cut - Allowance) * ratio)
}

// BandOf 判断拉距所属档位
func BandOf(draw float64) BandDef {
	for _, b := range Bands {
		if draw < b.Max {
			return b
		}
	}
	return Bands[len(Bands)-1]
}

// BallOf 按锥度、厚度与档位查推荐钢珠；查不到返回空
func BallOf(taper string, thick float64, band string) string {
	for _, row := range SpecTables[taper] {
		if row.Band == band && math.Abs(row.Thick-thick) < 1e-9 {
			return row.Ball
		}
	}
	return ""
}

// BallClayOf 按锥度、厚度与档位查推荐泥丸（钢珠规格 + 2mm）
func BallClayOf(taper string, thick float64, band string) string {
	return ClayOf(BallOf(taper, thick, band))
}

// ParseBall 解析珠子规格标注："8-8.5珠" → (8, 8.5)，"7珠" → (7, 7)
func ParseBall(label string) (lo, hi float64, ok bool) {
	s := strings.TrimSpace(strings.TrimSuffix(strings.TrimSpace(label), "珠"))
	if s == "" {
		return 0, 0, false
	}
	parts := strings.SplitN(s, "-", 2)
	lo, err := strconv.ParseFloat(strings.TrimSpace(parts[0]), 64)
	if err != nil {
		return 0, 0, false
	}
	hi = lo
	if len(parts) == 2 {
		hi, err = strconv.ParseFloat(strings.TrimSpace(parts[1]), 64)
		if err != nil {
			return 0, 0, false
		}
	}
	return lo, hi, true
}

// mmText 整数不带小数点，半整数保留一位：7 → "7"，7.5 → "7.5"
func mmText(v float64) string {
	if math.Abs(v-math.Round(v)) < 1e-9 {
		return strconv.Itoa(int(math.Round(v)))
	}
	return strconv.FormatFloat(v, 'f', 1, 64)
}

// BallLabel 由规格区间生成标注：(8, 8.5) → "8-8.5珠"，(7, 7) → "7珠"
func BallLabel(lo, hi float64) string {
	if math.Abs(hi-lo) < 1e-9 {
		return mmText(lo) + "珠"
	}
	if lo > hi {
		lo, hi = hi, lo
	}
	return mmText(lo) + "-" + mmText(hi) + "珠"
}

// ClayOf 由钢珠规格推算泥丸规格：整体上浮 ClayOffset（2mm）
func ClayOf(steel string) string {
	lo, hi, ok := ParseBall(steel)
	if !ok {
		return ""
	}
	return BallLabel(lo+ClayOffset, hi+ClayOffset)
}

// BallScaleAt 按实际拉距修正钢珠规格的系数。
// 同一副皮筋、同一拉伸比下，储能 ∝ 应力 × 应变 × 体积 ∝ 裁长 ∝ 拉距；
// 想让初速相当，弹丸质量就应与储能同比，而直径 ∝ 质量^(1/3)，
// 所以系数 = (你的拉距 ÷ 该档位典型拉距)^(1/3)。
// 例：短拉典型 77cm 推 8-8.5珠，同厚度拉到 62cm 只有 0.93 倍 → 7.5-8珠。
func BallScaleAt(draw, center float64) float64 {
	if draw <= 0 || center <= 0 {
		return 1
	}
	return math.Cbrt(draw / center)
}

// AdjustBall 按系数缩放钢珠规格：落到 0.5mm 档，并限制在 6–13mm（市售常用区间）
func AdjustBall(label string, scale float64) string {
	lo, hi, ok := ParseBall(label)
	if !ok || scale <= 0 {
		return label
	}
	q := func(v float64) float64 {
		v = math.Round(v*2) / 2
		if v < 6 {
			v = 6
		}
		if v > 13 {
			v = 13
		}
		return v
	}
	return BallLabel(q(lo*scale), q(hi*scale))
}

// SpecOf 按锥度、厚度与档位查规格行
func SpecOf(taper string, thick float64, band string) *SpecRow {
	rows := SpecTables[taper]
	for i := range rows {
		if rows[i].Band == band && math.Abs(rows[i].Thick-thick) < 1e-9 {
			return &rows[i]
		}
	}
	return nil
}

// ForkToHand 撑头→皮兜 换算为 手到手（量两手指尖）
func ForkToHand(draw float64) float64 {
	if draw <= 0 {
		return 0
	}
	return Round1(draw + HandOffset)
}

// HandToFork 手到手 换算为 撑头→皮兜
func HandToFork(hand float64) float64 {
	if hand <= HandOffset {
		return 0
	}
	return Round1(hand - HandOffset)
}

// ThickResult 单个厚度的计算结果
type ThickResult struct {
	Thick    float64 `json:"thick"`
	Ratio    float64 `json:"ratio"`
	Cut      float64 `json:"cut"`
	Tied     float64 `json:"tied"`
	Rec      float64 `json:"rec"`      // 该厚度在档位典型拉距下的推荐裁切
	RecTied  float64 `json:"recTied"`  // 推荐裁切的绑好长度
	Delta    float64 `json:"delta"`    // 按你的拉距算 − 推荐裁切
	Ball     string  `json:"ball"`     // 已按你的拉距修正的钢珠
	BallBase string  `json:"ballBase"` // 档位典型拉距下的基准钢珠
	BallClay string  `json:"ballClay"`
}

// Result 一次完整计算的结果
type Result struct {
	Draw        float64       `json:"draw"`
	Taper       string        `json:"taper"`
	TaperWide   float64       `json:"taperWide"`
	TaperNarrow float64       `json:"taperNarrow"`
	Band        string        `json:"band"`
	BandDesc    string        `json:"bandDesc"`
	BandAnchor  string        `json:"bandAnchor"`
	BandMin     float64       `json:"bandMin"`
	BandMax     float64       `json:"bandMax"`
	BandCenter  float64       `json:"bandCenter"`
	Thick       float64       `json:"thick"`
	Ratio       float64       `json:"ratio"`
	Cut         float64       `json:"cut"`
	Tied        float64       `json:"tied"`
	Rec         float64       `json:"rec"`
	RecTied     float64       `json:"recTied"`
	Delta       float64       `json:"delta"`
	Ball        string        `json:"ball"`
	BallBase    string        `json:"ballBase"`
	BallScale   float64       `json:"ballScale"`
	BallClay    string        `json:"ballClay"`
	Rows        []ThickResult `json:"rows"`
}

// Calculate 汇总一次计算：当前厚度结果 + 全厚度对照
func Calculate(taper string, draw, thick, ratioOverride float64) Result {
	def, _ := TaperOf(taper)
	band := BandOf(draw)
	res := Result{
		Draw:        draw,
		Taper:       def.Code,
		TaperWide:   def.Wide,
		TaperNarrow: def.Narrow,
		Band:        band.Name,
		BandDesc:    band.Desc,
		BandAnchor:  band.Anchor,
		BandMin:     band.Min,
		BandMax:     band.Max,
		BandCenter:  band.Center,
		Thick:       thick,
	}

	ratioRows := RatioTables[def.Code]
	res.BallScale = BallScaleAt(draw, band.Center)
	res.Rows = make([]ThickResult, 0, len(ratioRows))
	for _, r := range ratioRows {
		ratio := RatioOf(def.Code, r.Thick, 0)
		cut := CutLength(draw, ratio)
		spec := SpecOf(def.Code, r.Thick, band.Name)
		baseBall := BallOf(def.Code, r.Thick, band.Name)
		ball := AdjustBall(baseBall, res.BallScale)
		tr := ThickResult{
			Thick:    r.Thick,
			Ratio:    ratio,
			Cut:      cut,
			Tied:     TiedLength(cut),
			Ball:     ball,
			BallBase: baseBall,
			BallClay: ClayOf(ball),
		}
		if spec != nil {
			tr.Rec = spec.Cut
			tr.RecTied = spec.Tied
			tr.Delta = Round1(cut - spec.Cut)
		}
		res.Rows = append(res.Rows, tr)
		if math.Abs(r.Thick-thick) < 1e-9 {
			res.Ratio = RatioOf(def.Code, r.Thick, ratioOverride)
			res.Cut = CutLength(draw, res.Ratio)
			res.Tied = TiedLength(res.Cut)
			res.Rec = tr.Rec
			res.RecTied = tr.RecTied
			res.Delta = tr.Delta
			res.Ball = tr.Ball
			res.BallBase = tr.BallBase
			res.BallClay = tr.BallClay
		}
	}
	return res
}
