# 弹弓皮筋助手

输入拉距，自动算出皮筋裁剪长度、绑好长度、推荐钢珠与泥丸规格、档位建议。Go 单二进制 + Docker 双部署，前端零依赖、离线可用。

```
拉距 77cm · 0.60mm · 短拉 · 2012  →  裁 15.5cm · 绑 13.5cm · 钢珠 8-8.5珠 · 泥丸 10-10.5珠
拉距 112cm · 0.60mm · 大拉 · 2515  →  裁 24.4cm · 绑 22.4cm · 钢珠 10.5珠  · 泥丸 12.5珠
拉距 139cm · 0.60mm · 满拉 · 2012  →  裁 26.4cm · 绑 24.4cm · 钢珠 10珠    · 泥丸 12珠
```

同一拉距（85cm / 0.60mm / 中拉）换锥度，只看裁切与配珠的变化：

```
2010 → 裁 16.4cm · 钢珠 8珠     · 泥丸 10珠
2012 → 裁 16.9cm · 钢珠 8.5-9珠 · 泥丸 10.5-11珠
2513 → 裁 18.0cm · 钢珠 9珠     · 泥丸 11珠
2515 → 裁 19.0cm · 钢珠 9.5珠   · 泥丸 11.5珠
```

![界面预览](docs/preview-dark.png)

<details>
<summary>浅色模式预览（白昼霓虹）</summary>

![浅色模式](docs/preview-light.png)

</details>

## 功能

- **视觉主题**：赛博朋克 HUD 风格 —— 霓虹青 / 品红双色、36px 网格底纹、CRT 扫描线、切角按钮与渐变描边面板；深色为原生形态，右上角一键切浅色（白昼霓虹），打印时自动降级为白底黑字
- **拉距输入**：滑块 + 数字输入 + ±1cm 步进 + 四档快选一键切换，实时联动
- **档位标尺**：短拉 / 中拉 / 大拉 / 满拉按真实区间比例画出，当前拉距直接落在对应色块
- **你的四档拉距**：短 / 中 / 大 / 满拉四个值自己填，存本机；默认是档位典型值 77 / 89 / 112 / 139（成人平均，非个人实测），也可按身高估算
- **实时结果**：建议裁剪长度、绑好后长度、推荐钢珠、推荐泥丸、采用拉伸比
- **钢珠 / 泥丸双推荐**：钢珠 = 厚度 × 档位基准表，再按你的实际拉距修正（珠径 ∝ (拉距 ÷ 档位典型)^(1/3)）；泥丸按钢珠 +2mm 换算
- **全厚度对照**：12 档厚度（0.45–1.20mm）横向对比，格内直接显示按当前拉距算出的裁长
- **档位对照表**：12 个厚度并列，每个裁切格内附「绑好」小字（推荐裁切+绑好 / 你的裁切+绑好 / 差异 / 钢珠 / 泥丸）
- **实测拉伸比**：填入厂家实测值可覆盖参考值，全站计算同步采用
- **反向计算**：已知皮筋长度，反推适合的拉距（同时给出撑头口径与手到手口径）
- **锥度切换**：2010 / 2012 / 2513 / 2515 各一套完整数据（12 厚度 × 4 档位），整站联动，并给出四种锥度同条件裁切对比
- **3D 瞄准教学**：手写三维（无第三方库）的弹道演示 —— 可旋转视角，调距离 / 靶高 / 初速 / 侧风，实时看抛物线、理论瞄点、弹着点与偏差；**点住皮兜往后拉再松手就能真打一发**，带皮筋回弹音、靶面撞击音与环数语音播报；正侧视附「弹道下坠刻度」，每 5m 标出累计下坠 cm 数；另附靶面视图与 6 步瞄准要领
- **页脚版本号**：显示当前运行版本（来自 `/api/config` 的 `version`，构建时由 `-ldflags` 注入）
- **深色模式**：跟随系统，可手动切换，也可用 `?theme=light|dark` 指定
- **打印 / 导出 PDF**：不再整页硬塞，而是生成一张 A4「配置单」——只印当前选中的拉距 / 档位 / 锥度 / 厚度 / 拉伸比与裁切结果、钢珠泥丸、计算式，交互控件、对照表、工具与说明全部不打印，一页装得下
- **HTTP API**（`/api/calc`、`/api/config`）

## 快速开始

### 方式一：本地运行（需 Go 1.23+）

```bash
go run .
# 打开 http://localhost:8080
```

改端口：`PORT=9000 go run .`

### 方式二：编译二进制

```bash
go build -trimpath -ldflags "-s -w" -o slingshot-calc .
make cross   # 交叉编译 Linux / macOS / Windows，产物在 dist/
```

前端资源通过 `embed` 打包进二进制，单文件即可运行。

### 方式三：Docker

```bash
docker build -t slingshot-calc:latest .
docker run --rm -p 8080:8080 --name slingshot-calc slingshot-calc:latest
```

或 `docker compose up -d --build`（常驻、健康检查、日志轮转）。镜像基于 alpine，非 root（uid 10001）。

## HTTP API

### `GET /api/health`

```json
{ "status": "ok", "time": "2026-12-09T08:13:19+08:00" }
```

### `GET /api/config`

返回全部基础数据：按锥度分组的拉伸比表 `ratioTables` 与规格表 `specTables`、档位 `bands`、锥度 `tapers`、公式常量 `allowance / tieLoss / clayOffset / handOffset`、个人默认值 `personal` 与估算系数 `personalFactors`。

### `GET /api/calc`

| 参数 | 必填 | 说明 |
|---|---|---|
| `draw` | 是 | 拉距（撑头→皮兜），cm，范围 20–300 |
| `thick` | 否 | 皮筋厚度，mm，默认 0.60；可选 0.45–1.20 共 12 档 |
| `taper` | 否 | 锥度 `2012`（默认）、`2010`、`2513`、`2515`；其它值返回 400 |
| `ratio` | 否 | 实测拉伸比，1–12，填了则优先采用 |

```bash
curl "http://localhost:8080/api/calc?draw=85&thick=0.6&taper=2012"
```

```json
{
  "draw": 85,
  "taper": "2012",
  "band": "中拉",
  "bandAnchor": "皮兜过耳后（乳突）",
  "bandMin": 80.5,
  "bandMax": 94.5,
  "bandCenter": 89,
  "ratio": 5.7,
  "cut": 16.9,
  "tied": 16.3,
  "rec": 17.6,
  "recTied": 17.0,
  "delta": -0.7,
  "ball": "8.5-9珠",
  "ballBase": "8.5-9珠",
  "ballScale": 0.9848,
  "ballClay": "10.5-11珠",
  "rows": [
    { "thick": 0.45, "ratio": 6.0, "cut": 16.2, "rec": 16.8, "delta": -0.6, "ball": "7.5珠", "ballClay": "9.5珠" }
  ]
}
```

`rec` 为该厚度在档位典型拉距下的推荐裁切，`delta` = 按你的拉距算 − 推荐裁切；`ball` 已按你的拉距修正，`ballBase` 是修正前的档位基准，`ballScale` 是修正系数（= (拉距 ÷ 档位典型)^(1/3)）。接口已开启 CORS。

页面深链：`?draw=62&thick=0.6&taper=2012&theme=light`，另支持 `?height=140` 直接按身高估算四档（不写本机存储）。

## 计算规则

```
裁剪长度 = 拉距 ÷ 拉伸比 + 2cm        （两端绑筋各预留 1cm）
绑好长度 = 裁剪长度 − 2cm             （两端各 1cm 被绑筋缠住、不参与拉伸）
                                    ⇒ 绑好 × 拉伸比 = 拉距（自洽校验）
可用拉距 = (皮筋长度 − 2cm) × 拉伸比   （反向计算）
推荐钢珠 = 档位基准 × (拉距 ÷ 档位典型拉距)^(1/3)   （储能 ∝ 拉距，珠径 ∝ 质量^(1/3)）
推荐泥丸 = 推荐钢珠 + 2mm
拉距（本站口径） = 撑头（弓眼）→ 皮兜的直线距离
手到手（卷尺量两手指尖） ≈ 拉距 + 13cm
```

## 3D 瞄准教学

页面里的「瞄准教学 · 3D 弹道」是纯前端实现（`web/aim.js`，无第三方库、无网络请求，随 `go:embed` 打进二进制）：

```
发射方向 = 枪口 → 瞄点（靶面上的一点）
飞行时间 t = 距离 ÷ 初速          （沿射击方向的水平分量）
高低   y(t) = v₀·u_y·t − ½·g·t²   （重力下坠）
左右   x(t) = v₀·u_x·t + ½·a·t²   （侧风横向加速度 a = 0.35 × 风速）
```

- **理论瞄点**（金色）：二分求解「打中靶心」所需的瞄点，随距离 / 初速 / 侧风自动重算
- **你的瞄点**（品红）：可手动拖动的两个滑块（高低 / 左右），改了就能看到弹着点偏多少
- **弹着点**（红色）：按你的瞄点实际算出的落点，附高低 / 左右偏差与飞行时间
- **拖皮兜击发**：点住画布里的皮兜往后拉、松手就是一次真实击发。拉得越满初速越高（60–115cm 拉距 ↔ 57–110 m/s，按 89cm/85m/s 线性折算）；拉的方向决定偏哪边——发射方向是「皮兜 → 弓门」，所以**往下拉打得更高**、往右拉打得偏左，跟真弓一致。竖向灵敏度按「本距离需要的抬量」自适应，远距离也能拉得动
- **10 环靶与播报**：靶面 10 环（每环 2.2cm），命中即报环数，画面大字 + 语音（`speechSynthesis`）+ 音效（Web Audio 合成的皮筋回弹声与靶面撞击声，无外部音频文件）；右下角累计「已发 N 发 · 最好 X 环」
- **弹道下坠刻度**（浅蓝，仅正侧视显示）：沿距离轴每 5m（远距离自动放宽到 10m / 15m）从「无重力视线」垂直量到实际弹道，量线长度即该处的累计下坠，旁边标 cm 数；视线与弹道之间的空隙正好放数字，不压环不压线
- **取景**：位移放大倍数 K 与整体缩放都自适应，保证弓、靶、瞄点在任何参数下都在画面内
- **画面为示意**：距离轴做了压缩、垂直位移放大 2× 左右（倍数显示在标题栏），否则 15m 外 15cm 的下坠在屏幕上只有几个像素；**所有读数仍按真实物理计算**

校核过的算例：85 m/s / 15m → 下坠 15.3cm（解析解 15.25）、55 m/s / 30m → 146.2cm（解析解 145.8）；把瞄点故意设低 6cm（8m / 95m/s），读数给出 −9.5cm 并提示「打低了 9cm」。

支持 URL 参数直接指定场景，便于分享与核对：

```
?adist=25&ahigh=0&av0=70&awind=4&aaim=-8&aaimx=-3&aview=side
# adist 距离 m / ahigh 靶高 cm / av0 初速 m/s / awind 侧风 m/s
# aaim、aaimx 瞄点偏移 cm / aview=side|top 视角
# apull=dx,dy 预置一次拉弓（px，正右正下）/ afire=1 载入即发射（分享与截图核对用）
```

参考拉伸比（随厚度增加而下降，乳胶配方决定，厚度主要影响拉力）：

| 厚度 mm | 0.45 | 0.50 | 0.55 | 0.60 | 0.65 | 0.70 | 0.75 | 0.80 | 0.90 | 1.00 | 1.10 | 1.20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2010<br>20→10 · ×0.94 | 6.3 | 6.2 | 6.0 | 5.9 | 5.7 | 5.6 | 5.4 | 5.3 | 5.2 | 5.2 | 5.2 | 5.2 |
| 2012<br>20→12 · ×1.00 | 6.2 | 6.0 | 5.8 | 5.7 | 5.5 | 5.4 | 5.2 | 5.1 | 5.0 | 5.0 | 5.0 | 5.0 |
| 2513<br>25→13 · ×1.19 | 5.8 | 5.6 | 5.4 | 5.3 | 5.1 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 |
| 2515<br>25→15 · ×1.25 | 5.6 | 5.4 | 5.2 | 5.1 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 | 5.0 |

建议工作拉伸比：**2010 为 5.2–6.3 倍**、**2012 为 5.0–6.2 倍**、**2513 为 5.0–5.8 倍**、**2515 为 5.0–5.6 倍**。整张表都落在 **5.0–6.3 倍**这个安全区里：低于 5 倍皮筋在静止段就松弛，出速掉、回弹拖沓、弹道随室温飘；高于 6.3 倍寿命骤降。厚度越大取值越靠下限，因为厚皮内应力大、可用的形变余量小。

**5.0 是硬下限，不是「可以再往下商量」的软边界**。旧表最厚档给到 3.2 倍，代价是皮筋被裁得过长：拉距 80cm、1.0mm 按 3.2 倍算出来要裁 27cm，而正确值是 **18cm**（80 ÷ 5.0 + 2）。多出来的 9cm 根本拉不到 80cm 的位，实际是「皮筋没绷开就撒放」——初速低、弹道下垂、散布大，还会被误判成手法问题。

厚度 ≥0.90mm 时 2012 自己已贴 5.0 下限，宽锥度无法再往下走，四种锥度的裁切会**收敛到同一值**。这不是漏算：此时该减薄皮筋或换小锥度，继续加长只会让皮筋更松。钢珠档位仍然不同（2515 比 2012 大一档）。

档位按**实际拉距**判定（撑头→皮兜），与皮筋长度无关：

| 档位 | 拉距（撑头→皮兜） | 手到手参考 | 后手锚点 | 特点 |
|---|---|---|---|---|
| 短拉 | ≤ 80.5cm | ≤ 93cm | 皮兜贴颧骨 / 嘴角 | 行程短、出速快，骨骼定位最稳，适合快速连射与 15m 内 |
| 中拉 | 80.5–94.5cm | 94–107cm | 皮兜过耳后（乳突） | 威力与精度最平衡，竞技与狩猎主流 |
| 大拉 | 94.5–118cm | 108–131cm | 肩后 / 手臂近伸直 | 初速高，对背肌与一致性要求高，皮筋消耗快 |
| 满拉 | ≥ 118cm | ≥ 131cm | 双臂完全展开、后手不靠位（悬空） | 行程与初速上限最高；无骨骼靠位、一致性最难，皮筋贴极限寿命最短 |

四档拉距默认填的是各档位典型值 **77 / 89 / 112 / 139**（成人平均），**本项目不预设任何人的实测值**——每个人臂展、锚点不同，请填自己量的。`按身高估算` 按 **典型值 × 身高 ÷ 178** 等比缩放（成人臂展≈身高，误差约 ±5cm，只作起点），所以 178cm 估出来正好是 77 / 89 / 112 / 139；身材明显偏小时四档会整体下移。

**钢珠为什么跟拉距走**：同一副皮筋、同一拉伸比下，储能 ∝ 应力 × 应变 × 体积 ∝ 裁长 ∝ 拉距；想让初速相当，弹丸质量就应与储能同比例，直径 ∝ 质量^(1/3)，故

```
珠径 = 档位基准珠径 × (你的拉距 ÷ 该档位典型拉距)^(1/3)      // 落到 0.5mm 档，限 6–13mm
```

例：短拉典型 77cm 配 0.60mm / 2012 基准 8-8.5珠；同配置拉到 62cm 只有 0.93 倍 → **7.5-8珠**（泥丸 9.5-10珠）。只按「厚度 + 档位」查表、不管拉距长度是不对的——62cm 与 80cm 都在短拉区间，但储能差 30%，珠号必须区分。

**锥度之间的换算依据**：以 2012（平均宽 (20+12)/2 = 16mm）为基准，**截面积倍数 = 平均宽 ÷ 16**：

| 锥度 | 宽端→窄端 | 平均宽 | 截面积倍数 | 拉伸比修正 | 同拉距裁切 | 钢珠 |
|---|---|---|---|---|---|---|
| 2010 | 20 → 10 | 15mm | 0.94 | +0.15（顶 6.3 上限） | 比 2012 短约 0.5cm | 2012 − 0.5mm |
| 2012 | 20 → 12 | 16mm | 1.00 | 基准 | — | 基准 |
| 2513 | 25 → 13 | 19mm | 1.19 | −0.45 | 比 2012 长约 1cm | 2515 − 0.5mm |
| 2515 | 25 → 15 | 20mm | 1.25 | −0.60 | 比 2012 长约 2cm | 2012 + 一档 |

**满拉档的钢珠**由代码按「大拉 + 0.5mm」派生（`ShiftBall`），不再手写第 4 张表：满拉典型 139 对大拉 112，(139/112)^(1/3) ≈ 1.07，珠径约 +0.5mm，与「珠径 ∝ 拉距^(1/3)」的修正口径同源。拉伸比与厚度有关、与档位无关，所以满拉沿用同一张 `RatioTables`。

拉伸比修正按「系数每 +0.01 拉伸比 −0.024」线性插值（2515 的 +0.25 → −0.60 是实测锚点），再统一钳进 5.0–6.3 安全区。物理含义是**同一档位拉到相近拉力**：截面积大了，就得用更低的形变、也就是更长的皮筋把拉力拉回同一水平。所以 2515 不是简单「等比放大裁长」，28cm 那种按宽度等比例放大的算法在物理上不成立。

## 数据来源与核对

本项目的数据来自弓友社群与厂商公开资料，并做了交叉核对；**不是实验室实测**，同一款皮筋不同批次、温度、湿度都会让数值偏移。

| 项目 | 参考来源 | 核对结论 |
|---|---|---|
| 拉距口径 | 今日头条《玩弹弓多长的皮筋比较合适?》、《大胜户外》量法说明 | 通行量法是撑头→皮兜；用卷尺量两指尖会明显偏大，差的正是弓门与手掌，取 **13cm** 修正 |
| 档位划分 | 美篇《谈谈弹弓配置及扁皮筋》、竞技弓司《弹弓拉距怎么定》 | 社群常见的 60–90 / 91–110 / 111–130 是**手到手**口径；换算成撑头口径约为 ≤80 / 81–94 / ≥95 |
| 拉伸比 | Indian Slingshot《Thickness / Taper / Ammo Guide》（短拉 5.0×、中拉 5.5×、蝶式 6.0×，明确 safe 5×–6×）；1688 扁皮筋卷材标称（AA 暴力黄 5.5–6.2×、B 配方竞技版 6.3–6.8×）；SimpleShot 5:1 下料基准与 Calculator Academy 同口径计算器；弹弓迷、1633、九将军长度表 | 三家独立资料的交集就是 **5–6 倍**；取 2012 为 6.2→5.0 递减，上限封在 B 配方下限 6.3 |
| 厚度配珠 | 淘宝《20 宽扁皮筋厚度与拉距配置》、百度文档《弹弓皮筋尺寸规格》 | 0.55mm≈8 珠，每 +0.1mm 约 +0.5mm 珠径；本站同档位按此梯度排 |
| 2515 | 淘宝《25-15 锥度怎么选》《威纳尔 2515 指南》、京东 2515 规格页 | 厚度 0.45–1.2、成品牌 16–19 / 19–21 / 22–24cm；拉伸比 4.2–5.5，钢珠比 2012 大一档 |
| 满拉档 | 今日头条 LEO《大拉中拉短拉哪种好》、贴吧《关于大拉皮筋》实测帖 | 社群公认的大拉上限是手到手 130cm（撑头约 117cm），再往上就是「双臂完全展开、后手不靠位」，故满拉从撑头 118cm 起、典型 139cm；贴吧有人自量大拉 140cm、6.5 倍皮筋裁 24cm，可作长臂参考 |
| 2010 / 2513 | 市售规格（20-10、25-13 均为常见锥度）+ 上面的截面积规则推导 | 两者的拉伸比、钢珠由 2012 / 2515 按截面积系数推出，**属推导值**，有实测可覆盖 |
| 泥丸 | 弓友配置惯例 | 普遍比钢珠大 1–2mm，本站取 +2mm |

### 本次数据订正

1. **2010 锥度截面积系数** 1.13 → **0.94**（(20+10)/2 ÷ 16 = 0.9375，原值算错）
2. **2515 标准裁切** 20 / 23 / 28cm → 按「典型拉距 ÷ 拉伸比 + 2」推导（0.60mm 为 17.4 / 19.8 / 24.4cm）；原 28cm 是按宽度等比放大，物理上不成立
3. **档位边界** 90 / 115 → **80.5 / 94.5**，与真实人体范围对齐；后追加「满拉」档，大拉上界收到 118，形成短 / 中 / 大 / 满四档
4. **整表拉伸比重标定**（最新一次）：2012 由旧表 5.6→3.2 改为 **6.2→5.0**，四锥度同步重算并钳进 5.0–6.3 安全区；旧表最厚档 3.2 倍把 1.0mm 皮筋裁到 27cm（正确 18cm），皮筋长 9cm 拉不到位，是最严重的一处误导。新增 `TestRatioFloor` 守住「80cm/1.00mm → 18cm」与「全表不越界、随厚度单调不增」
5. **新增 1.10 / 1.20mm** 两档厚度，覆盖市售加厚规格
6. **规格表改为由数据推导**：推荐裁切 = 档位典型拉距 ÷ 该厚度拉伸比 + 2，与拉伸比表严格自洽，新增测试保证 48 行全部一致
7. **前端兜底数据改为由 `/api/config` 生成**，避免手抄误差
8. **新增 2010 / 2513 两套完整锥度**（此前只作速查、点不动）：拉伸比按截面积系数插值，2010 的薄档顶到 1:6 上限；钢珠 2010 = 2012 − 0.5mm、2513 = 2515 − 0.5mm；`SpecTables` 改为按 `Tapers` 里 `Calculated` 标记自动生成，加锥度只需补 `RatioTables` + `Balls` 两张表
9. **推荐钢珠改为随实际拉距修正**（此前只看厚度 + 档位）：62cm 与 80cm 同属短拉，但储能差 30%，却给出同一个 8-8.5珠。现按 `档位基准 × (拉距 ÷ 档位典型)^(1/3)` 修正并落到 0.5mm 档，62cm 得 7.5-8珠；接口新增 `ballBase` / `ballScale` 便于核对
10. **身高估算系数** 0.44 / 0.48 / 0.58 → **典型值 ÷ 178**（0.4326 / 0.5 / 0.6292 / 0.7809）。原系数在 178cm 上算出 78 / 85 / 103，与档位典型 77 / 89 / 112 不是一套体系，且个子偏矮时「中拉」会落进短拉区间；现在 178cm 估出的正好是典型值，偏矮时页面会明说「你的中拉 70cm 在系统区间里归为短拉，区间按成人标定」
11. **厚度格不再忽略实测拉伸比**（原来只有表格跟随实测值，10 个厚度格仍用参考值）
12. **新增「满拉」档**（双臂完全展开、后手不靠位）：撑头口径 ≥118cm、典型 139cm；大拉上界由 150 收到 118；规格表 36 → 48 行、滑块与输入上限 150 → 175；钢珠按「大拉 + 0.5mm」派生，拉伸比沿用同一张表

## 数据说明

- `calc.go` 中的 `RatioTables`（拉伸比）、`Bands`（四档位）、`Balls`（钢珠矩阵，前三档手写、满拉派生）是唯一数据源；
  `SpecTables` 在 `init()` 中由三者推导，不再手写 48 行。
- 推荐裁切按档位典型拉距（短 77 / 中 89 / 大 112 / 满 139cm）推算，是通用基准；「按你的拉距算」才是个人精确值，两者差 1–2cm 属正常。
- 修改数据后重新编译生效；前端兜底数据由 `/api/config` 生成（`web/app.js` 中 `FALLBACK` 段），平时会被接口数据覆盖。
- 0.80–1.20 各档、2010 与 2513 整套数据为按物理关系与市售规格推导，若有厂家实测参数，改 `RatioTables` / `Balls` 即可。
- 想再加锥度：在 `Tapers` 里写一行（`Calculated: true`），再补 `RatioTables["代号"]` 与 `Balls["代号"]`，36 行规格表会自动生成，前端卡片也会自动多一张。

## 目录结构

```
.
├── main.go             HTTP 服务、路由、API、优雅退出
├── calc.go             数据表与计算逻辑（无外部依赖）
├── calc_test.go        单元测试（含数据自洽性校验）
├── web/
│   ├── index.html      页面结构
│   ├── app.css         样式（深浅主题、响应式、打印）
│   └── app.js          交互与本地计算（含兜底数据）
├── Dockerfile / docker-compose.yml / Makefile
└── go.mod              无第三方依赖
```

## 提示

皮筋的实际拉伸系数受厂家配方、锥度、气温、湿度影响，表中数值仅作参考。新皮筋建议先裁一副试绑，确认拉力手感后再批量下料。皮筋出现裂纹、发白、变软应立即更换；任何时候都不要空放，不要对人、对动物试射。

---

# 工程化构建 · 发布 · 部署指南

本章节说明本项目的**二进制如何生成**、**镜像如何推送**、**服务如何部署**，以及日常维护的**标准命令**。
工程层（构建脚本 / CI 工作流 / systemctl 部署）与业务层（`calc.go`、`main.go`、`web/`）严格隔离：本章所有改动均不触碰任何计算逻辑与页面功能。

> 项目结构速览：
> - `calc.go` / `main.go` / `web/` —— 业务层，计算规则与页面，**发版流程不修改**
> - `VERSION` —— 版本号唯一来源，由发版脚本改写、由流水线校验
> - `scripts/` —— 构建、发版、安装、卸载脚本
> - `.github/workflows/release.yml` —— 唯一一条发版流水线（链式 6 个 job）
> - `bin/slingshot-calc` —— 本地构建产物；`dist/` —— 交叉编译产物

## 一、环境要求

| 依赖 | 版本要求 | 说明 |
|------|----------|------|
| Go | 1.23+ | `go.mod` 声明 `go 1.23`；无第三方依赖，无需 `go mod download` |
| make | 任意 | 提供全部构建/运行入口 |
| bash | 4+ | 运行 `scripts/*.sh`（Windows 用 Git Bash） |
| gh | 2.x | 发版时触发并查询 GitHub Actions（`gh auth login` 需含 `workflow` 权限） |
| jq | 任意 | `build-and-push.sh` 解析流水线 JSON 用 |
| docker | 可选 | 仅本地构建镜像时需要；CI 中由 GitHub Runner 完成 |

## 二、目录结构（工程层）

```
.
├── VERSION                     版本号唯一来源（纯文本，如 1.0.0）
├── version.go                  版本变量（构建时 -ldflags 注入，不参与计算）
├── scripts/
│   ├── build-and-push.sh       发版：bump 版本 → 提交 → 打 tag → 触发流水线 → 打印运行信息
│   ├── install.sh              安装为 systemd 服务（-p 端口 / -d 数据目录 / -y）
│   ├── uninstall.sh            卸载服务与二进制（-y / --purge / --keep-data）
│   └── run-server.bat          Windows 本地前台运行
├── .github/workflows/release.yml   单条链式发版流水线
├── Dockerfile                  多阶段构建，multi-arch（amd64 / arm64）
├── docker-compose.yml          本地/单机部署（mobufan/slingshot-calc:latest）
└── Makefile                    本地构建入口
```

> `install.sh` 与 `uninstall.sh` 的 CLI 规范、颜色输出、参数风格与
> [fan-video](https://github.com/meimolihan/fan-video) 保持一致，便于同一套运维习惯复用。

## 三、本地构建

### 3.1 一键构建

```bash
make build          # → bin/slingshot-calc（Windows 为 bin/slingshot-calc.exe）
```

版本号取自 `VERSION` 文件，通过 `-ldflags "-X main.Version=$(cat VERSION)"` 注入：

```bash
make build VERSION=1.0.1     # 临时指定版本
```

### 3.2 交叉编译

```bash
make cross          # → dist/slingshot-calc_{linux_amd64,linux_arm64,darwin_arm64,windows_amd64.exe}
```

产物名与 GitHub Release 资产名一致（`slingshot-calc_linux_amd64`），`install.sh` 按此命名下载。

### 3.3 校验

```bash
make vet            # go vet ./...
make test           # go test ./...
PORT=18080 ./bin/slingshot-calc &
curl -fsS http://127.0.0.1:18080/api/health
curl -fsS "http://127.0.0.1:18080/api/calc?draw=80&thick=1.00&taper=2012"   # 应返回 cut = 18.0
```

## 四、版本与发版

版本号遵循语义化 `vX.Y.Z`，**只允许通过发版脚本修改**：

```bash
bash scripts/build-and-push.sh v1.0.1 --yes -m "修正 xxx"
```

脚本按顺序完成：

1. **CNB 同名仓库检测**：缺 `CNB_ACCESS_TOKEN` / `~/.cnb_token` 时跳过；
2. **清理重复 tag / Release**：远端已存在同名 Release 时先删除（含 tag）；
3. **版本 bump**：写入 `VERSION`、更新 `Dockerfile` 的 `ARG APP_VERSION`；
4. **写发版备注**：生成 `RELEASE_NOTES.md`（镜像地址 + 二进制安装/卸载命令）；
5. **提交并推 tag**：`chore: bump version to X.Y.Z` → `git push origin main` → `git tag vX.Y.Z` → push tag；
6. **显式触发流水线**：`gh workflow run release.yml -f tag=vX.Y.Z --ref vX.Y.Z`；
7. **打印流水线信息**：状态、提交标题、Run ID、已耗时，以及 `gh run watch / view / --log-failed` 快捷命令。

> 流水线**只由 `workflow_dispatch` 触发**：日常 `git push`、打 tag 都不会产生 workflow run，
> 一次发版只产生一条记录，Actions 列表保持干净。

## 五、CI/CD 流水线

`.github/workflows/release.yml` 为单条链式流水线，job 之间用 `needs` 串行，任一环失败即整体失败：

```
test（vet / 测试 / 编译 / 二进制冒烟）
  └─ docker-smoke（构建 amd64 镜像 + 容器健康检查）
       └─ build-binaries（linux amd64 + arm64 + sha256 + artifact）
            └─ publish-release（GitHub Release，附二进制与 sha256）
                 └─ build-docker（multi-arch 推送 Docker Hub + GHCR）
                      └─ sync-cnb（best-effort，失败不阻塞发版）
```

关键变量：

| 变量 | 值 | 说明 |
|------|-----|------|
| `GO_VERSION` | `1.23` | 与 `go.mod` 一致 |
| `DOCKERHUB_IMAGE` | `mobufan/slingshot-calc` | 官方发布镜像 |
| `GHCR_IMAGE` | `ghcr.io/<repo>` | GitHub 容器仓库镜像 |
| `RELEASE_TAG` | `workflow_dispatch` 输入 | 形如 `v1.0.0`，需与 `VERSION` 一致 |

镜像 tag 规则：`vX.Y.Z`、`X.Y.Z`、`latest` 三个 tag 同时推送，覆盖 `linux/amd64` 与 `linux/arm64`。

需要的仓库 Secrets：`DOCKERHUB_USERNAME`、`DOCKERHUB_TOKEN`、`CNB_ACCESS_TOKEN`。

三者**均为可选**，缺任何一个都不会让流水线失败：

| 缺失的 Secret | 行为 | 提示级别 |
|---|---|---|
| `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` | 跳过 Docker Hub，只推 `ghcr.io`；发版备注里不给出拉不到的 Docker Hub 地址 | `notice`（不是 `warning`，Annotations 不产生黄色告警） |
| `CNB_ACCESS_TOKEN` | 跳过 CNB 同步（本就是 best-effort 环节） | `notice` + 写入 Job Summary |

也就是说，**空 Secrets 的仓库也能一键发版拿到二进制 + GHCR 镜像**；补齐 Secret 后重跑同一版本即可把 Docker Hub / CNB 补上。Secret 不跨仓库继承，每个新仓库都要单独配置。

## 六、服务器部署（systemd）

标准安装命令（**固定约定**）：

```bash
bash scripts/install.sh -p 8080 -d /var/lib/slingshot-calc -y
```

- 二进制安装到 `/usr/local/bin/slingshot-calc`
- 数据目录固定为 `/var/lib/slingshot-calc`（仅存放日志；应用本身无状态）
- 安装记录写入 `/etc/slingshot-calc.conf`
- 服务单元 `/etc/systemd/system/slingshot-calc.service`，`Environment=PORT=<端口>`
- 自动开放防火墙端口（firewalld / ufw / iptables）
- 无 systemd 环境自动回退为后台运行模式（`nohup`）

远程一键安装（无本地产物时自动从 Release 下载对应架构；**加速镜像优先**，`ghfast.top` → `ghproxy.net` → `gh.xxooo.cf` → `githubproxy.cc` → 原始 GitHub 地址兜底，逐个换源直到拿到 ELF 魔数正确的文件）：

```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/install.sh)" -p 8080 -d /var/lib/slingshot-calc -y
```

安装脚本参数：

| 参数 | 说明 |
|------|------|
| `-p, --port` | 监听端口（默认 `8080`） |
| `-d, --data` | 数据目录（默认 `/var/lib/slingshot-calc`） |
| `-b, --bin` | 二进制源路径（默认 `bin/slingshot-calc`，显式指定后不回退下载） |
| `-y, --yes` | 免交互，未指定项全部使用默认值 |
| `-h, --help` | 帮助 |

## 七、运维命令

```bash
# 状态与日志
systemctl status slingshot-calc
systemctl restart slingshot-calc
journalctl -u slingshot-calc -n 100 -f

# 升级（覆盖二进制并重启）
bash scripts/install.sh -p 8080 -d /var/lib/slingshot-calc -y

# 卸载（保留数据目录）
bash scripts/uninstall.sh -y

# 卸载并删除数据目录
bash scripts/uninstall.sh -y --purge
```

卸载脚本同样支持远程执行：

```bash
bash -c "$(curl -sSL https://raw.githubusercontent.com/meimolihan/slingshot-calc/main/scripts/uninstall.sh)" -y --purge
```

## 八、Docker 部署

官方镜像：`mobufan/slingshot-calc:latest`

```bash
# 拉取运行
docker run -d --name slingshot-calc -p 8080:8080 \
  -e TZ=Asia/Shanghai \
  mobufan/slingshot-calc:latest

# 或使用 compose（带 build：本地无该镜像时会先构建，再以该 tag 常驻运行）
docker compose up -d --build
```

`docker-compose.yml` 只保留五件事：`build` / `image` / `ports` / `restart` / 日志轮转。
`TZ`、`PORT`、`HEALTHCHECK` 都写在 Dockerfile 里（ENV 与 HEALTHCHECK 指令），compose 直接继承，
要改端口用 `-p 9090:8080` 或加 `environment` 覆盖，不必重复声明默认值。

本地构建镜像：

```bash
make image                      # → mobufan/slingshot-calc:<VERSION> 与 :latest
make image-run                  # 前台运行，端口 $(PORT)
docker build --build-arg APP_VERSION=$(cat VERSION) -t mobufan/slingshot-calc:latest .
```

镜像特性：`alpine:3.21` 基础镜像、非 root（uid 10001）运行、内置 `HEALTHCHECK`（`/api/health`）、
`APP_VERSION` 与 OCI 标签同步、支持 `linux/amd64` / `linux/arm64`。

## 九、常见问题

- **`go:embed` 页面 404**：`web/` 必须随源码一起进入构建上下文；`.dockerignore` 未排除 `web/`，请勿自行添加。
- **发版后 Actions 无 run**：流水线只接受 `workflow_dispatch`。手动触发：
  `gh workflow run release.yml -f tag=v1.0.0 --ref v1.0.0`。
- **流水线报「VERSION 与 tag 不一致」**：直接用 `gh` 打 tag 会绕过版本 bump，务必走 `scripts/build-and-push.sh`。
- **`gh: command not found` / 未授权**：`gh auth login` 后重试，token 需含 `workflow` 权限。
- **镜像推送 401**：检查 `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` 是否配置在 **Secrets**（非 Variables）。
- **脚本在 Windows 报 `bad interpreter: /bin/bash^M`**：仓库已通过 `.gitattributes` 强制 `*.sh` 使用 LF；本地若仍异常，`git config core.autocrlf false` 后重新 checkout。
