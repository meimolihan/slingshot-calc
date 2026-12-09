/* ============================================================
   弹弓皮筋助手 · 3D 瞄准教学
   纯手写三维：世界坐标 → 视图坐标 → 透视投影，无第三方库
   ------------------------------------------------------------
   物理：从枪口（皮兜释放点）沿「枪口→瞄点」方向以初速 v0 射出，
        受重力与侧风作用，求它穿过靶面时的落点。
   画面：距离轴做了压缩、垂直/横向位移放大 2×，好让下坠看得见；
        所有读数仍按真实物理计算，画面只作示意。
   ============================================================ */
(function () {
  'use strict';

  const cv = document.getElementById('aimCanvas');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const faceCv = document.getElementById('aimFace');
  const fctx = faceCv ? faceCv.getContext('2d') : null;

  /* ---------------- 常量 ---------------- */
  const G = 9.80665;      // 重力加速度
  const ZV = 5.0;         // 靶子的视觉深度（固定，保证构图稳定）
  const CAM_D = 8.0;      // 相机到焦点距离
  const WIND_A = 0.35;    // 侧风加速度系数（m/s² 每 m/s 风速）
  const RING = 0.22;      // 靶面半径（米）
  const RINGS = 10;       // 靶面环数（10 环制，每环 2.2cm）

  const DRAW_MIN = 0.60;  // 最小拉距 m（拉满时对应最大初速）
  const DRAW_MAX = 1.15;
  const DRAW_REF = 0.89;  // 初速基准：89cm 拉距 → V0_REF
  const V0_REF = 85;
  const PULL_MAX = 170;   // 拖拽满行程 px
  const POUCH_REST = [0, 0.01, -0.45];  // 皮兜静止位置（物理坐标）

  /* ---------------- 状态 ---------------- */
  const S = {
    dist: 15,     // 目标距离 m
    high: 0,      // 靶心相对枪口高度 m
    v0: 85,       // 初速 m/s
    wind: 0,      // 侧风 m/s（+ 向右）
    aimY: 0,      // 瞄点相对靶心的高度偏移 m（用户可调）
    aimX: 0,      // 瞄点相对靶心的左右偏移 m（用户可调）
    yaw: -0.36,
    pitch: 0.15,
    orbit: false,
    pull: { x: 0, y: 0 },  // 皮兜相对弓门的屏幕偏移 px（正右 / 正下）
    mute: false,
    shots: 0,     // 累计发射数
    best: 0       // 最好成绩（环）
  };

  // 一次击发的动画状态
  const shot = {
    active: false,   // 弹丸在飞
    t: 0,            // 已飞行时间（秒）
    tEnd: 0,
    ux: 0, uy: 0, uz: 0,
    v0: 85, wind: 0, dist: 15, high: 0,
    trail: [],
    result: null     // { score, at }
  };

  let W = 0, H = 0, FOCAL = 1000;
  let K = 2.0;            // 横向 / 垂直放大倍数（自适应取景，见 frameScene）
  let ZOOM = 1;           // 整体缩放（取景兜底：俯视/侧视时靠它把深度轴也收进画面）
  let FOCUS_Y = 0.05;     // 相机焦点高度（视觉单位）
  let eye = [0, 0, -5], camF = [0, 0, 1], camR = [1, 0, 0], camU = [0, 1, 0];

  /* ---------------- 向量工具 ---------------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const norm = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const mix = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ];

  /* ---------------- 物理 ---------------- */
  // 物理坐标 → 视觉坐标（x/y 放大 K，z 压到固定深度）
  const vis = (p) => [p[0] * K, p[1] * K, (p[2] / S.dist) * ZV];

  // 瞄准 (ax, ay)（米，靶面上的绝对坐标）时的弹着点
  function impactOf(ax, ay) {
    const L = Math.hypot(ax, ay, S.dist) || 1;
    const ux = ax / L, uy = ay / L, uz = S.dist / L;
    const vz = S.v0 * uz;
    const t = vz > 0.5 ? S.dist / vz : 99;
    return {
      x: S.v0 * ux * t + 0.5 * WIND_A * S.wind * t * t,
      y: S.v0 * uy * t - 0.5 * G * t * t,
      t: t
    };
  }

  // 二分求「打中靶心」所需的瞄点（米）
  function solveAim() {
    let ax = 0, ay = S.high;
    for (let k = 0; k < 4; k++) {
      // 先解左右：弹着点 x 随瞄点 x 单调递增
      let lo = -4, hi = 4;
      for (let i = 0; i < 44; i++) {
        const mid = (lo + hi) / 2;
        if (impactOf(mid, ay).x < 0) lo = mid; else hi = mid;
      }
      ax = (lo + hi) / 2;
      // 再解高低：弹着点 y 随瞄点 y 单调递增
      lo = -3; hi = 8;
      for (let i = 0; i < 44; i++) {
        const mid = (lo + hi) / 2;
        if (impactOf(ax, mid).y < S.high) lo = mid; else hi = mid;
      }
      ay = (lo + hi) / 2;
    }
    return { ax: ax, ay: ay };
  }

  /* ---------------- 皮兜 / 拉距 ---------------- */
  // 弓门处 1 物理米对应多少像素（随取景变化，每帧现算）
  function pxPerMeter() {
    const o = proj(vis([0, 0, 0]));
    const u = proj(vis([0, 0.12, 0]));
    if (!o || !u) return 40;
    return Math.max(6, Math.abs(u.y - o.y) / 0.12);
  }

  // 皮兜当前物理坐标：屏幕上的拉拽量换算成米
  function pouchPos() {
    const s = pxPerMeter();
    const cap = 0.20 * s;                     // 视觉上最多偏 20cm
    const px = Math.max(-cap, Math.min(cap, S.pull.x));
    const py = Math.max(-cap, Math.min(cap, S.pull.y));
    return [px / s, POUCH_REST[1] - py / s, POUCH_REST[2]];
  }

  // 拉距（米）：以「正握到贴脸点」为中位，往下拉更满、往上推更松
  function drawLenOf(dy) {
    const t = Math.max(0, Math.min(1, 0.5 + dy / (2 * PULL_MAX)));
    return DRAW_MIN + (DRAW_MAX - DRAW_MIN) * t;
  }

  // 命中环数：0 = 脱靶
  function scoreOf(hit, high) {
    const r = Math.hypot(hit.x, hit.y - high);
    if (r > RING) return 0;
    return Math.max(1, Math.min(RINGS, RINGS - Math.floor(r / (RING / RINGS))));
  }

  /* ---------------- 取景 ---------------- */
  // 让「靶心 + 抬瞄点 + 弹道最低点」整体落在画面里：
  // 放大倍数 K 与焦点高度都跟着弹道范围走，避免远距离时瞄点跑出画面。
  function frameScene(correct, hit) {
    const bowBottom = -0.290;                      // 弓柄最低点
    const top = Math.max(correct.ay, S.high + RING, hit.y) + 0.06;
    const bot = Math.min(bowBottom, S.high - RING, hit.y) - 0.04;
    const span = Math.max(0.34, top - bot);
    // 靶面处的可见高度（视觉单位）：与分辨率无关
    const visible = (CAM_D + 0.45 * ZV) / 2.6;
    K = Math.max(0.45, Math.min(2.4, (visible * 0.76) / span));
    const mid = (top + bot) / 2;

    // 关键点：弓柄底、最高瞄点、靶上下沿。逐轮缩小直到全部落在画面内，
    // 因为近处的弓与远处的瞄点对「可见高度」的要求不同，一次算不准。
    const probe = [
      [0, bowBottom, 0],          // 弓柄底
      [0, 0, 0],                  // 弓门中点（枪口，弹道起点）
      [0, 0.01, -0.45],           // 皮兜（后拉）
      pouchPos(),                 // 皮兜被拉到的地方
      [0, top, S.dist],           // 最高瞄点
      [0, S.high - RING, S.dist], // 靶下沿
      [0, S.high + RING, S.dist]  // 靶上沿
    ];
    // K 只管「位移放大」，压不动深度轴；俯视 / 侧视时深度轴会撑破画面，
    // 所以再叠一层整体缩放 ZOOM 做兜底。
    ZOOM = 1;
    for (let it = 0; it < 18; it++) {
      FOCUS_Y = mid * K;
      setupCam();
      let ok = true;
      for (let i = 0; i < probe.length; i++) {
        const q = proj(vis(probe[i]));
        if (!q || q.y < 10 || q.y > H - 26 || q.x < 2 || q.x > W - 2) { ok = false; break; }
      }
      if (ok) return;
      ZOOM *= 0.88;
      if (ZOOM < 0.2) break;
    }
    FOCUS_Y = mid * K;
    setupCam();
  }

  /* ---------------- 相机 ---------------- */
  function setupCam() {
    const F = [0, FOCUS_Y, ZV * 0.5];
    const cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    const cy = Math.cos(S.yaw), sy = Math.sin(S.yaw);
    eye = [
      F[0] + CAM_D * sy * cp,
      F[1] + CAM_D * sp,
      F[2] - CAM_D * cy * cp
    ];
    camF = norm(sub(F, eye));
    camR = norm(cross(camF, [0, 1, 0]));
    camU = cross(camR, camF);
    FOCAL = H * 2.6 * ZOOM;
  }

  const NEAR = 0.15;

  function toView(p) {
    const d = sub(p, eye);
    return [dot(d, camR), dot(d, camU), dot(d, camF)];
  }

  function projView(v) {
    return {
      x: W / 2 + FOCAL * v[0] / v[2],
      y: H / 2 - FOCAL * v[1] / v[2]
    };
  }

  function proj(p) {
    const v = toView(p);
    if (v[2] < NEAR) return null;
    return projView(v);
  }

  // 带近平面裁剪的 3D 线段
  function seg(a, b) {
    let va = toView(a), vb = toView(b);
    if (va[2] < NEAR && vb[2] < NEAR) return null;
    if (va[2] < NEAR) va = mix(va, vb, (NEAR - va[2]) / (vb[2] - va[2]));
    else if (vb[2] < NEAR) vb = mix(vb, va, (NEAR - vb[2]) / (va[2] - vb[2]));
    return [projView(va), projView(vb)];
  }

  function line3(a, b) {
    const s = seg(a, b);
    if (!s) return;
    ctx.moveTo(s[0].x, s[0].y);
    ctx.lineTo(s[1].x, s[1].y);
  }

  /* ---------------- 主题色 ---------------- */
  let C = {};
  function readTheme() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n, f) => (cs.getPropertyValue(n) || '').trim() || f;
    C = {
      brand: g('--brand', '#22e6ff'),
      accent: g('--accent', '#ff2e97'),
      ink: g('--ink', '#e6f7ff'),
      muted: g('--muted', '#6c8598'),
      line: g('--line', 'rgba(34,230,255,.14)'),
      ok: g('--short', '#3dffa2'),
      dark: document.documentElement.getAttribute('data-theme') !== 'light'
    };
    // 3D 场景单独配色：深色要霓虹、浅色要够深，两套都保证在各自底色上看得清
    C.aimC = C.dark ? '#ffd166' : '#d97706';    // 理论瞄点
    C.pathC = C.dark ? '#3dffa2' : '#0e9f6e';   // 弹道
  }

  function glow(color, blur) {
    ctx.shadowColor = color;
    ctx.shadowBlur = C.dark ? blur : blur * 0.35;
  }
  function noGlow() {
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  }

  /* ---------------- 绘制 ---------------- */
  function drawGround() {
    const gy = -0.5;                     // 物理地面：枪口下方 0.5m
    ctx.save();
    ctx.lineWidth = 1;
    // 纵向线
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.26;
      ctx.strokeStyle = C.line;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      line3(vis([x, gy, -0.4]), vis([x, gy, S.dist * 1.04]));
      ctx.stroke();
    }
    // 横向线
    const step = S.dist / 10;
    for (let k = 0; k <= 10; k++) {
      ctx.strokeStyle = C.line;
      ctx.globalAlpha = 0.22 + 0.36 * (k / 10);
      ctx.beginPath();
      line3(vis([-1.04, gy, k * step]), vis([1.04, gy, k * step]));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAxis() {
    // 瞄准基准线（枪口水平方向）
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.brand;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    line3(vis([0, 0, -0.3]), vis([0, 0, S.dist]));
    ctx.stroke();
    ctx.setLineDash([]);

    // 距离标尺：放在靶环下方，避免刻度数字压在环上
    const yScale = -(RING + 0.14);
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = C.muted;
    ctx.beginPath();
    line3(vis([0, yScale, 0]), vis([0, yScale, S.dist]));
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.font = '10px "SF Mono", Consolas, monospace';
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'center';
    for (let m = 5; m < S.dist; m += 5) {
      const p = proj(vis([0, yScale + 0.03, m]));
      const q = proj(vis([0, yScale - 0.03, m]));
      if (!p || !q) continue;
      ctx.strokeStyle = C.muted;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.fillText(m + 'm', q.x, q.y + 12);
    }
    ctx.restore();
  }

  function drawTarget(aim, correct, hit) {
    const zt = ZV;
    const cy = S.high * K;

    // 靶架
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = C.muted;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    line3([0, cy - RING * K, zt], [0, -0.5 * K, zt]);
    ctx.stroke();
    ctx.restore();

    // 靶面背板
    const corners = [
      [-RING * K * 1.12, cy + RING * K * 1.12, zt],
      [RING * K * 1.12, cy + RING * K * 1.12, zt],
      [RING * K * 1.12, cy - RING * K * 1.12, zt],
      [-RING * K * 1.12, cy - RING * K * 1.12, zt]
    ].map(proj);
    if (corners.every(Boolean)) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].x, corners[i].y);
      ctx.closePath();
      ctx.fillStyle = C.dark ? 'rgba(6,14,26,.82)' : 'rgba(255,255,255,.52)';
      ctx.fill();
      ctx.restore();
    }

    // 同心环：10 环制，奇数环淡、偶数环实，5/10 环加重
    const rings = [];
    for (let k = 1; k <= RINGS; k++) {
      const key = k === 5 || k === RINGS;
      const even = k % 2 === 0;
      rings.push({
        r: k / RINGS,
        c: k > 5 ? C.accent : C.brand,
        w: key ? 1.6 : (even ? 1.0 : 0.7),
        a: key ? 0.9 : (even ? 0.5 : 0.22)
      });
    }
    ctx.save();
    for (const rg of rings) {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const th = (i / 40) * Math.PI * 2;
        const p = proj([Math.cos(th) * RING * K * rg.r, cy + Math.sin(th) * RING * K * rg.r, zt]);
        if (p) pts.push(p);
      }
      if (pts.length < 3) continue;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.globalAlpha = rg.a;
      ctx.strokeStyle = rg.c;
      ctx.lineWidth = rg.w;
      if (rg.w > 1.4) glow(rg.c, 8);
      ctx.stroke();
      noGlow();
    }
    // 十字准线
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = C.brand;
    ctx.lineWidth = 1;
    ctx.beginPath();
    line3([-RING * K * 1.08, cy, zt], [-RING * K * 0.3, cy, zt]);
    line3([RING * K * 0.3, cy, zt], [RING * K * 1.08, cy, zt]);
    line3([0, cy + RING * K * 1.08, zt], [0, cy + RING * K * 0.3, zt]);
    line3([0, cy - RING * K * 0.3, zt], [0, cy - RING * K * 1.08, zt]);
    ctx.stroke();
    ctx.restore();

    // 理论瞄点（绿）
    const ca = proj([correct.ax * K, correct.ay * K, zt]);
    if (ca) {
      ctx.save();
      ctx.strokeStyle = C.aimC;
      ctx.lineWidth = 1.8;
      glow(C.aimC, 10);
      ctx.beginPath();
      ctx.arc(ca.x, ca.y, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ca.x - 10, ca.y); ctx.lineTo(ca.x - 7, ca.y);
      ctx.moveTo(ca.x + 7, ca.y); ctx.lineTo(ca.x + 10, ca.y);
      ctx.stroke();
      noGlow();
      ctx.restore();
    }

    // 用户瞄点（品红 X）
    const ua = proj([aim.ax * K, aim.ay * K, zt]);
    if (ua) {
      ctx.save();
      ctx.strokeStyle = C.accent;
      ctx.lineWidth = 2;
      glow(C.accent, 10);
      ctx.beginPath();
      ctx.moveTo(ua.x - 5, ua.y - 5); ctx.lineTo(ua.x + 5, ua.y + 5);
      ctx.moveTo(ua.x + 5, ua.y - 5); ctx.lineTo(ua.x - 5, ua.y + 5);
      ctx.stroke();
      noGlow();
      ctx.restore();
    }

    // 弹着点（红点 + 偏差连线）
    const hp = proj([hit.x * K, hit.y * K, zt]);
    if (hp) {
      const cp = proj([0, S.high * K, zt]);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255,90,90,.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (cp) { ctx.moveTo(cp.x, cp.y); ctx.lineTo(hp.x, hp.y); }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff4d4d';
      glow('#ff4d4d', 12);
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      noGlow();
      ctx.restore();
    }
  }

  function drawSlingshot(pouch) {
    // 世界原点就是枪口：弹道、靶心、皮兜全都以 y=0 为基准。
    // 所以撑头必须画在 y=0 —— 弹丸才会从两个撑头正中间穿出去。
    // （旧版把撑头放在 y=0.215，等于把枪口埋到弓门下方 21.5cm，
    //   弹道看着像从弓身侧面冒出来，皮兜也比撑头低了一大截。）
    const tipL = [-0.058, 0, 0];
    const tipR = [0.058, 0, 0];
    if (!pouch) pouch = POUCH_REST;

    // 拉得越满，皮筋越细越长（示意拉伸）
    const stretch = Math.min(1, Math.hypot(S.pull.x, S.pull.y) / PULL_MAX);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 皮筋（两条）
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 1.8 - 0.5 * stretch;
    ctx.globalAlpha = 0.85;
    glow(C.accent, 9 + 6 * stretch);
    ctx.beginPath();
    line3(vis(tipL), vis(pouch));
    line3(vis(tipR), vis(pouch));
    ctx.stroke();

    // 弓身
    ctx.strokeStyle = C.brand;
    ctx.lineWidth = 4.5;
    ctx.globalAlpha = 1;
    glow(C.brand, 14);
    ctx.beginPath();
    line3(vis([0, -0.290, 0]), vis([0, -0.155, 0]));      // 手柄
    line3(vis([0, -0.155, 0]), vis([-0.030, -0.115, 0]));  // 左叉根
    line3(vis([-0.030, -0.115, 0]), vis(tipL));            // 左叉
    line3(vis([0, -0.155, 0]), vis([0.030, -0.115, 0]));
    line3(vis([0.030, -0.115, 0]), vis(tipR));
    ctx.stroke();

    // 皮兜
    const pp = proj(vis(pouch));
    if (pp) {
      ctx.fillStyle = C.accent;
      glow(C.accent, 12);
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, 3.2 + 1.6 * stretch, 0, Math.PI * 2);
      ctx.fill();
      noGlow();

      // 还没打过时，画一圈呼吸提示：这里可以拖
      if (!S.shots && !shot.active && Math.hypot(S.pull.x, S.pull.y) < 4) {
        const ph = (Math.sin(performance.now() / 420) + 1) / 2;
        ctx.globalAlpha = 0.25 + 0.35 * (1 - ph);
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 12 + ph * 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.75;
        ctx.font = '10px "SF Mono", Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = C.accent;
        // 皮兜现在就在弓门中间，文字若贴着它下移会压在弓柄上；
        // 改挂画布底部一行，呼吸圈继续指着皮兜
        ctx.fillText('拖住皮兜往后拉，松手撒放', W / 2, H - 18);
      }
    }
    noGlow();
    ctx.restore();
  }

  function drawTrajectory(aim, hit) {
    const L = Math.hypot(aim.ax, aim.ay, S.dist) || 1;
    const ux = aim.ax / L, uy = aim.ay / L, uz = S.dist / L;
    const tEnd = hit.t;
    const n = 56;

    ctx.save();
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.pathC;
    ctx.globalAlpha = 0.95;
    glow(C.pathC, 12);
    ctx.beginPath();
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const t = (tEnd * i) / n;
      const p = [
        S.v0 * ux * t + 0.5 * WIND_A * S.wind * t * t,
        S.v0 * uy * t - 0.5 * G * t * t,
        S.v0 * uz * t
      ];
      const s = proj(vis(p));
      if (!s) { prev = null; continue; }
      if (!prev) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
      prev = s;
    }
    ctx.stroke();
    noGlow();
    ctx.restore();
  }

  function drawAimLine(aim) {
    const p = proj([aim.ax * K, aim.ay * K, ZV]);
    const o = proj([0, 0, 0]);
    if (!p || !o) return;
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = C.accent;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------------- 弹道下坠刻度 ---------------- */
  // 只有接近正侧视时深度轴才在屏幕上铺开，逐段量线才不会糊成一团
  function isSideOn() {
    return Math.abs(Math.cos(S.yaw)) < 0.62 && Math.abs(S.pitch) < 0.85;
  }

  // 沿距离轴每隔几米，从「无重力视线」垂直量到实际弹道，
  // 量线长度就是这一段的累计下坠量，旁边标 cm 数。
  function drawDropScale(aim, hit) {
    if (!isSideOn()) return;

    const L = Math.hypot(aim.ax, aim.ay, S.dist) || 1;
    const vy = S.v0 * (aim.ay / L);
    const vz = S.v0 * (S.dist / L);
    if (vz < 0.5) return;

    // 刻度间距：最多 6 段，免得数字挤在一起
    let step = 5;
    while (S.dist / step > 6) step += 5;

    const lc = C.dark ? '#8fd8ff' : '#0b6f8f';

    ctx.save();
    ctx.font = '10px "SF Mono", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1;

    for (let z = step; z <= S.dist + 1e-6; z += step) {
      const t = z / vz;
      const yLine = aim.ay * (z / S.dist);        // 视线（当作没有重力）
      const yTraj = vy * t - 0.5 * G * t * t;     // 实际弹道
      const drop = yLine - yTraj;                 // 米，正值 = 掉在视线下方
      if (drop < 0.002) continue;

      const pTop = proj(vis([0, yLine, z]));
      const pBot = proj(vis([0, yTraj, z]));
      if (!pTop || !pBot) continue;
      const len = Math.hypot(pBot.x - pTop.x, pBot.y - pTop.y);
      if (len < 7) continue;

      // 竖向量线
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = lc;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // 视线端短横线（刻度线）
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(pTop.x - 3.5, pTop.y);
      ctx.lineTo(pTop.x + 3.5, pTop.y);
      ctx.stroke();

      // 弹道端落点
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = C.pathC;
      ctx.beginPath();
      ctx.arc(pBot.x, pBot.y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 数值贴在量线右侧的空隙里；靶面那一格会压到靶环，改挂到瞄点右侧
      if (len >= 15) {
        const txt = (drop * 100).toFixed(drop >= 0.1 ? 0 : 1) + 'cm';
        const last = S.dist - z < step * 0.5;
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = lc;
        if (last) ctx.fillText(txt, pTop.x + 12, pTop.y);
        else ctx.fillText(txt, (pTop.x + pBot.x) / 2 + 6, (pTop.y + pBot.y) / 2);
      }
    }
    ctx.restore();
  }

  /* ---------------- 靶面视图 ---------------- */
  function drawFace(aim, correct, hit) {
    if (!fctx) return;
    const n = faceCv.width, c = n / 2;
    const scale = (n * 0.46) / RING;   // 像素 / 米（以靶心为原点）

    fctx.clearRect(0, 0, n, n);
    fctx.save();
    fctx.translate(c, c);

    // 环（10 环制，与 3D 靶面一致）
    for (let k = 1; k <= RINGS; k++) {
      const key = k === 5 || k === RINGS;
      const even = k % 2 === 0;
      fctx.beginPath();
      fctx.arc(0, 0, (RING * scale * k) / RINGS, 0, Math.PI * 2);
      fctx.globalAlpha = key ? 0.9 : (even ? 0.5 : 0.2);
      fctx.strokeStyle = k > 5 ? C.accent : C.brand;
      fctx.lineWidth = key ? 1.4 : 0.8;
      fctx.stroke();
    }
    fctx.globalAlpha = 0.5;
    fctx.strokeStyle = C.brand;
    fctx.lineWidth = 0.8;
    fctx.beginPath();
    fctx.moveTo(-c * 0.94, 0); fctx.lineTo(-RING * scale * 0.3, 0);
    fctx.moveTo(RING * scale * 0.3, 0); fctx.lineTo(c * 0.94, 0);
    fctx.moveTo(0, -c * 0.94); fctx.lineTo(0, -RING * scale * 0.3);
    fctx.moveTo(0, RING * scale * 0.3); fctx.lineTo(0, c * 0.94);
    fctx.stroke();

    // 理论瞄点
    fctx.globalAlpha = 1;
    fctx.strokeStyle = C.aimC;
    fctx.lineWidth = 1.5;
    fctx.beginPath();
    fctx.arc((correct.ax - 0) * scale, -(correct.ay - S.high) * scale, 4.5, 0, Math.PI * 2);
    fctx.stroke();

    // 用户瞄点
    fctx.strokeStyle = C.accent;
    fctx.lineWidth = 1.8;
    const ux = aim.ax * scale, uy = -(aim.ay - S.high) * scale;
    fctx.beginPath();
    fctx.moveTo(ux - 4, uy - 4); fctx.lineTo(ux + 4, uy + 4);
    fctx.moveTo(ux + 4, uy - 4); fctx.lineTo(ux - 4, uy + 4);
    fctx.stroke();

    // 弹着点
    fctx.fillStyle = '#ff4d4d';
    fctx.beginPath();
    fctx.arc(hit.x * scale, -(hit.y - S.high) * scale, 3.2, 0, Math.PI * 2);
    fctx.fill();

    fctx.restore();
  }

  /* ---------------- 弹丸飞行 ---------------- */
  function shotPos(t) {
    return [
      shot.v0 * shot.ux * t + 0.5 * WIND_A * shot.wind * t * t,
      shot.v0 * shot.uy * t - 0.5 * G * t * t,
      shot.v0 * shot.uz * t
    ];
  }

  function drawShot() {
    if (!shot.active) return;
    const s = proj(vis(shotPos(shot.t)));
    if (!s) return;

    ctx.save();
    ctx.lineCap = 'round';
    // 拖尾
    for (let i = 0; i < shot.trail.length; i++) {
      const q = shot.trail[i];
      const a = (i + 1) / shot.trail.length;
      ctx.globalAlpha = 0.26 * a;
      ctx.fillStyle = C.pathC;
      ctx.beginPath();
      ctx.arc(q.x, q.y, 1 + 2.4 * a, 0, Math.PI * 2);
      ctx.fill();
    }
    // 弹丸
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.dark ? '#ffffff' : '#06331f';
    glow(C.pathC, 18);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3.4, 0, Math.PI * 2);
    ctx.fill();
    noGlow();
    ctx.restore();
  }

  // 命中环数播报（画面大字，2 秒淡出）
  function drawResult() {
    if (!shot.result) return;
    const age = (performance.now() - shot.result.at) / 1000;
    if (age > 2.0) return;
    const k = shot.result.score;
    const txt = k > 0 ? k + ' 环' : '脱靶';
    const alpha = age < 1.3 ? 1 : Math.max(0, (2.0 - age) / 0.7);
    const pop = age < 0.18 ? 1 + (0.18 - age) * 2.0 : 1;
    const col = k >= 10 ? (C.dark ? '#ffd166' : '#b45309')
      : k >= 8 ? C.accent
        : k > 0 ? C.brand
          : C.muted;
    const sub = k >= 10 ? '正中靶心' : k >= 8 ? '很稳' : k > 0 ? '再稳一点' : '偏出靶面';

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(W / 2, H * 0.24);
    ctx.scale(pop, pop);
    ctx.font = 'bold 40px "SF Mono", Consolas, monospace';
    glow(col, 20);
    ctx.fillStyle = col;
    ctx.fillText(txt, 0, 0);
    noGlow();
    ctx.font = '11px "SF Mono", Consolas, monospace';
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillStyle = C.muted;
    ctx.fillText(sub, 0, 32);
    ctx.restore();
  }

  /* ---------------- 主绘制 ---------------- */
  let lastSideOn = null;

  function render() {
    if (!W || !H) return;
    readTheme();

    const correct = solveAim();
    const aim = { ax: 0 + S.aimX, ay: S.high + S.aimY };
    const hit = impactOf(aim.ax, aim.ay);
    frameScene(correct, hit);
    setupCam();

    ctx.clearRect(0, 0, W, H);

    // 底色
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    if (C.dark) {
      bg.addColorStop(0, 'rgba(8,16,30,.55)');
      bg.addColorStop(1, 'rgba(4,6,12,.85)');
    } else {
      bg.addColorStop(0, 'rgba(226,246,251,.85)');
      bg.addColorStop(1, 'rgba(243,246,252,.95)');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawGround();
    drawAxis();
    drawTarget(aim, correct, hit);
    drawTrajectory(aim, hit);
    drawAimLine(aim);
    drawDropScale(aim, hit);
    drawSlingshot(pouchPos());
    drawShot();
    drawFace(aim, correct, hit);
    drawResult();

    // 图例里的「下坠刻度」只在侧视时出现，跟画面保持一致
    const on = isSideOn();
    if (on !== lastSideOn) {
      lastSideOn = on;
      const lg = document.querySelector('.aim-legend');
      if (lg) lg.classList.toggle('drop-on', on);
    }

    paintStats(correct, aim, hit);
  }

  /* ---------------- 读数 ---------------- */
  const el = (id) => document.getElementById(id);

  function paintStats(correct, aim, hit) {
    const scaleTag = el('aimScale');
    if (scaleTag) {
      scaleTag.textContent = '（画面示意：距离轴压缩、位移放大 ×' + K.toFixed(1) + '）';
    }
    const box = el('aimStats');
    if (!box) return;
    const devY = (hit.y - S.high) * 100;   // cm，+ 为偏高
    const devX = hit.x * 100;              // cm，+ 为偏右
    const drop = 0.5 * G * hit.t * hit.t * 100;
    const lift = (correct.ay - S.high) * 100;
    const hitOK = Math.abs(devY) <= 2 && Math.abs(devX) <= 2;
    // 横向偏得更多时先报左右，否则只说「打低了 0cm」会很怪
    const lateral = Math.abs(devX) > Math.abs(devY);
    const verdict = hitOK ? '✓ 命中靶心区'
      : lateral
        ? (devX < 0 ? '← 偏左 ' : '→ 偏右 ') + Math.abs(devX).toFixed(0) +
          'cm，瞄点往' + (devX < 0 ? '右' : '左') + '挪'
        : (devY < 0 ? '↓ 打低了 ' : '↑ 打高了 ') + Math.abs(devY).toFixed(0) +
          'cm，瞄点再' + (devY < 0 ? '往上' : '往下') + '挪';

    const sign = (v) => (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '') + v.toFixed(1));
    const row = (k, v, cls) =>
      '<div class="aim-stat"><span class="k">' + k + '</span><b class="v' +
      (cls ? ' ' + cls : '') + '">' + v + '</b></div>';

    box.innerHTML =
      row('飞行时间', Math.round(hit.t * 1000) + ' ms') +
      row('高低偏差', sign(devY) + ' cm', Math.abs(devY) > 2 ? 'bad' : 'good') +
      row('左右偏差', sign(devX) + ' cm', Math.abs(devX) > 2 ? 'bad' : 'good') +
      row('本距离下坠', drop.toFixed(1) + ' cm') +
      row('需要抬瞄', sign(lift) + ' cm') +
      row('拉距', Math.round((S.v0 / V0_REF) * DRAW_REF * 100) + ' cm') +
      row('上次命中', shot.result ? (shot.result.score ? shot.result.score + ' 环' : '脱靶') : '—',
        shot.result && shot.result.score >= 8 ? 'good' : '') +
      '<div class="aim-verdict ' + (hitOK ? 'ok' : 'no') + '">' + verdict + '</div>' +
      (S.shots
        ? '<div class="aim-tally">已发 ' + S.shots + ' 发 · 最好 ' + S.best + ' 环</div>'
        : '');
  }

  /* ---------------- 音效（Web Audio 合成，无外部资源） ---------------- */
  let AC = null, noiseBuf = null;

  function ac() {
    const K = window.AudioContext || window.webkitAudioContext;
    if (!K) return null;
    if (!AC) { try { AC = new K(); } catch (e) { return null; } }
    if (AC.state === 'suspended') { AC.resume().catch(function () { }); }
    return AC;
  }

  function noise(a) {
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.3), a.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = a.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }

  // 撒放：皮筋回弹的低频「嗡」+ 珠子破空的「嗖」
  function playTwang() {
    if (S.mute) return;
    const a = ac(); if (!a) return;
    const t = a.currentTime;

    const o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(340, t);
    o.frequency.exponentialRampToValueAtTime(82, t + 0.13);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.24, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + 0.19);

    const n = noise(a), f = a.createBiquadFilter(), ng = a.createGain();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(2600, t);
    f.frequency.exponentialRampToValueAtTime(700, t + 0.14);
    f.Q.value = 1.1;
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    n.connect(f); f.connect(ng); ng.connect(a.destination);
    n.start(t); n.stop(t + 0.16);
  }

  // 命中：靶面「咚」+ 撞击噪声；十环再加两声清亮铃
  function playImpact(score) {
    if (S.mute) return;
    const a = ac(); if (!a) return;
    const t = a.currentTime;
    const good = score >= 8;

    const n = noise(a), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(good ? 1500 : 900, t);
    f.Q.value = 0.9;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(score > 0 ? 0.30 : 0.12, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    n.connect(f); f.connect(g); g.connect(a.destination);
    n.start(t); n.stop(t + 0.13);

    const o = a.createOscillator(), og = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(good ? 320 : 190, t);
    o.frequency.exponentialRampToValueAtTime(70, t + 0.18);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.20);
    o.connect(og); og.connect(a.destination);
    o.start(t); o.stop(t + 0.22);

    if (score >= 10) {
      [1320, 1980].forEach(function (hz, i) {
        const b = a.createOscillator(), bg = a.createGain();
        const st = t + 0.03 + i * 0.06;
        b.type = 'sine'; b.frequency.value = hz;
        bg.gain.setValueAtTime(0.0001, st);
        bg.gain.exponentialRampToValueAtTime(0.10, st + 0.01);
        bg.gain.exponentialRampToValueAtTime(0.0001, st + 0.5);
        b.connect(bg); bg.connect(a.destination);
        b.start(st); b.stop(st + 0.55);
      });
    }
  }

  // 语音播报环数
  function say(score) {
    if (S.mute) return;
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
    try {
      const u = new SpeechSynthesisUtterance(score > 0 ? score + '环' : '脱靶');
      u.lang = 'zh-CN';
      u.rate = 1.15;
      u.volume = 0.95;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { }
  }

  /* ---------------- 交互 ---------------- */
  function fit() {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (faceCv) {
      const fr = faceCv.getBoundingClientRect();
      const fs = Math.max(1, Math.round(fr.width));
      faceCv.width = Math.round(fs * dpr);
      faceCv.height = Math.round(fs * dpr);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    render();
  }

  let drag = null;   // 转视角
  let pull = null;   // 拉皮兜

  function localXY(e) {
    const r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // 同步「你的瞄点」「初速」滑块，让拖拽时读数跟手
  function syncAimInputs() {
    const ay = Math.round(S.aimY * 100), ax = Math.round(S.aimX * 100);
    if (ctlAimY && ctlAimY.inp) ctlAimY.inp.value = String(ay);
    if (el('aimAimYOut')) el('aimAimYOut').textContent = (ay > 0 ? '+' : '') + ay + ' cm';
    if (ctlAimX && ctlAimX.inp) ctlAimX.inp.value = String(ax);
    if (el('aimAimXOut')) {
      el('aimAimXOut').textContent =
        ax === 0 ? '0 cm' : (ax > 0 ? '右 ' : '左 ') + Math.abs(ax) + ' cm';
    }
    if (ctlV0 && ctlV0.inp) ctlV0.inp.value = String(S.v0);
    if (el('aimV0Out')) el('aimV0Out').textContent = S.v0 + ' m/s';
  }

  // 拉皮兜：位移 → 拉距（决定初速）+ 瞄点偏移。
  // 瞄点 = 抓兜那一刻的瞄点 + 拖拽量，满行程在靶面上移动 2 个靶半径；
  // 往下拉 = 打得更高（发射方向是「皮兜 → 弓门」），与真实弹弓一致。
  function setPull(dx, dy, base) {
    const m = Math.hypot(dx, dy);
    if (m > PULL_MAX) { dx = (dx / m) * PULL_MAX; dy = (dy / m) * PULL_MAX; }
    S.pull = { x: dx, y: dy };
    S.v0 = Math.max(55, Math.min(110,
      Math.round((V0_REF * drawLenOf(dy)) / DRAW_REF)));
    const span = 2 * RING;
    S.aimY = Math.max(-1.0, Math.min(2.0, base.ay + (dy / PULL_MAX) * span));
    S.aimX = Math.max(-0.60, Math.min(0.60, base.ax - (dx / PULL_MAX) * span));
    syncAimInputs();
  }

  // 撒放：按当前瞄点与初速发射
  function fire() {
    const ay = S.high + S.aimY;
    const L = Math.hypot(S.aimX, ay, S.dist) || 1;
    shot.ux = S.aimX / L;
    shot.uy = ay / L;
    shot.uz = S.dist / L;
    shot.v0 = S.v0;
    shot.wind = S.wind;
    shot.dist = S.dist;
    shot.high = S.high;
    shot.tEnd = impactOf(S.aimX, ay).t;
    shot.t = 0;
    shot.trail = [];
    shot.result = null;
    shot.active = true;
    S.pull = { x: 0, y: 0 };   // 皮兜弹回弓门
    playTwang();
    render();
  }

  function finishShot() {
    shot.active = false;
    const p = shotPos(shot.tEnd);
    const sc = scoreOf({ x: p[0], y: p[1] }, shot.high);
    shot.result = { score: sc, at: performance.now() };
    S.shots += 1;
    if (sc > S.best) S.best = sc;
    playImpact(sc);
    say(sc);
  }

  cv.addEventListener('pointerdown', function (e) {
    const p = localXY(e);
    const pp = proj(vis(pouchPos()));
    // 点中皮兜 → 拉弓；点别处 → 转视角
    if (pp && !shot.active && Math.hypot(p.x - pp.x, p.y - pp.y) < 34) {
      pull = { x0: p.x, y0: p.y, ox: S.pull.x, oy: S.pull.y, base: { ax: S.aimX, ay: S.aimY } };
      cv.classList.add('pulling');
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      render();
      return;
    }
    drag = { x: e.clientX, y: e.clientY, yaw: S.yaw, pitch: S.pitch };
    S.orbit = false;
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
  });

  cv.addEventListener('pointermove', function (e) {
    if (pull) {
      const p = localXY(e);
      // 从当前拉弓量开始累加位移，点下去那一下不会跳
      setPull(pull.ox + (p.x - pull.x0), pull.oy + (p.y - pull.y0), pull.base);
      render();
      return;
    }
    if (!drag) return;
    S.yaw = drag.yaw - (e.clientX - drag.x) * 0.006;
    S.pitch = Math.max(-0.35, Math.min(1.15, drag.pitch + (e.clientY - drag.y) * 0.005));
    render();
  });

  const endDrag = function () {
    drag = null;
    if (!pull) return;
    pull = null;
    cv.classList.remove('pulling');
    // 拉得太少不算一次击发
    if (Math.hypot(S.pull.x, S.pull.y) > 14) {
      fire();
    } else {
      S.pull = { x: 0, y: 0 };
      render();
    }
  };
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  cv.addEventListener('wheel', function (e) {
    e.preventDefault();
    // 滚轮微调俯仰，等价于「绕」视角
    S.pitch = Math.max(-0.35, Math.min(1.15, S.pitch + (e.deltaY > 0 ? 0.05 : -0.05)));
    render();
  }, { passive: false });

  // 视角按钮
  document.querySelectorAll('.aim-vbtn').forEach(function (b) {
    b.addEventListener('click', function () {
      const v = b.getAttribute('data-view');
      if (v === 'side') { S.yaw = -Math.PI / 2 + 0.02; S.pitch = 0.06; S.orbit = false; }
      else if (v === 'top') { S.yaw = 0; S.pitch = 1.05; S.orbit = false; }
      else if (v === 'orbit') { S.orbit = !S.orbit; }
      else { S.yaw = -0.36; S.pitch = 0.15; S.orbit = false; }
      b.classList.toggle('on', v === 'orbit' && S.orbit);
      render();
    });
  });

  // 音效开关（音效 + 环数播报一起关）
  const sndBtn = el('aimSnd');
  if (sndBtn) {
    try { S.mute = localStorage.getItem('aim-mute') === '1'; } catch (e) { }
    const paintSnd = function () {
      sndBtn.textContent = S.mute ? '音效 关' : '音效 开';
      sndBtn.classList.toggle('on', !S.mute);
    };
    paintSnd();
    sndBtn.addEventListener('click', function () {
      S.mute = !S.mute;
      try { localStorage.setItem('aim-mute', S.mute ? '1' : '0'); } catch (e) { }
      paintSnd();
      if (!S.mute) {
        const a = ac();
        if (a && a.state === 'suspended') a.resume().catch(function () { });
        playTwang();   // 顺手试听一下
      }
    });
  }

  // 环绕动画 + 弹丸飞行
  let lastTs = 0;
  function loop(ts) {
    const dt = lastTs ? Math.min(0.06, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    let dirty = false;

    if (S.orbit) { S.yaw += dt * 0.42; dirty = true; }

    if (shot.active) {
      shot.t += dt * 0.32;          // 慢放，弹道才看得清
      const s = proj(vis(shotPos(shot.t)));
      if (s) {
        shot.trail.push(s);
        if (shot.trail.length > 14) shot.trail.shift();
      }
      if (shot.t >= shot.tEnd) { shot.t = shot.tEnd; finishShot(); }
      dirty = true;
    } else if (shot.result) {
      // 结果大字淡出期间需要持续重绘
      if ((performance.now() - shot.result.at) / 1000 < 2.05) dirty = true;
    }

    if (dirty) render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------------- 控件绑定 ---------------- */
  function bindSlider(id, out, min, max, step, fmt, apply) {
    const inp = el(id), o = el(out);
    if (!inp) return;
    const sync = function () {
      const v = Number(inp.value);
      apply(v);
      if (o) o.textContent = fmt(v);
    };
    inp.addEventListener('input', sync);
    return { inp: inp, sync: sync };
  }

  const ctlDist = bindSlider('aimDist', 'aimDistOut', 5, 30, 1,
    (v) => v + ' m', (v) => { S.dist = v; });

  const ctlHigh = bindSlider('aimHigh', 'aimHighOut', -60, 80, 5,
    (v) => (v > 0 ? '+' : '') + v + ' cm', (v) => { S.high = v / 100; });

  const ctlV0 = bindSlider('aimV0', 'aimV0Out', 55, 110, 1,
    (v) => v + ' m/s', (v) => { S.v0 = v; });

  const ctlWind = bindSlider('aimWind', 'aimWindOut', -6, 6, 0.5,
    (v) => (v === 0 ? '无风' : (v > 0 ? '右风 ' : '左风 ') + Math.abs(v) + ' m/s'),
    (v) => { S.wind = v; });

  const ctlAimY = bindSlider('aimAimY', 'aimAimYOut', -100, 200, 1,
    (v) => (v > 0 ? '+' : '') + v + ' cm', (v) => { S.aimY = v / 100; });

  const ctlAimX = bindSlider('aimAimX', 'aimAimXOut', -60, 60, 1,
    (v) => (v === 0 ? '0 cm' : (v > 0 ? '右 ' : '左 ') + Math.abs(v) + ' cm'),
    (v) => { S.aimX = v / 100; });

  // 参数变化时，把「你的瞄点」重置到理论值（保持画面自洽），再让用户自己拖
  function syncAimToCorrect() {
    const c = solveAim();
    S.aimY = c.ay - S.high;
    S.aimX = c.ax;
    if (ctlAimY && ctlAimY.inp) {
      ctlAimY.inp.value = String(Math.round(S.aimY * 100));
      el('aimAimYOut').textContent = (S.aimY > 0 ? '+' : '') + Math.round(S.aimY * 100) + ' cm';
    }
    if (ctlAimX && ctlAimX.inp) {
      ctlAimX.inp.value = String(Math.round(S.aimX * 100));
      const cx = Math.round(S.aimX * 100);
      el('aimAimXOut').textContent =
        cx === 0 ? '0 cm' : (cx > 0 ? '右 ' : '左 ') + Math.abs(cx) + ' cm';
    }
  }

  ['aimDist', 'aimHigh', 'aimV0', 'aimWind'].forEach(function (id) {
    const inp = el(id);
    if (inp) inp.addEventListener('input', function () { syncAimToCorrect(); render(); });
  });

  ['aimAimY', 'aimAimX'].forEach(function (id) {
    const inp = el(id);
    if (inp) inp.addEventListener('input', function () { render(); });
  });

  const btn = el('aimCorrect');
  if (btn) btn.addEventListener('click', function () { syncAimToCorrect(); render(); });

  // 主题切换后重绘
  new MutationObserver(function () { render(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (window.ResizeObserver) {
    new ResizeObserver(function () { fit(); }).observe(cv);
  } else {
    window.addEventListener('resize', fit);
  }

  // 允许用 URL 参数直接指定场景，便于分享与核对：
  // ?adist=25&ahigh=0&av0=70&awind=4&aaim=-8&aaimx=-3&aview=side
  function applyAimQuery() {
    let q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    const set = function (id, key, conv) {
      const raw = q.get(key);
      if (raw === null || raw === '') return;
      const inp = el(id);
      if (!inp) return;
      const v = Number(raw);
      if (!isFinite(v)) return;
      const lo = Number(inp.min), hi = Number(inp.max);
      if (v < lo || v > hi) return;
      inp.value = String(v);
      if (conv) conv(v);
    };
    set('aimDist', 'adist');
    set('aimHigh', 'ahigh');
    set('aimV0', 'av0');
    set('aimWind', 'awind');
    set('aimAimY', 'aaim');
    set('aimAimX', 'aaimx');
    const view = q.get('aview');
    if (view === 'side') { S.yaw = -Math.PI / 2 + 0.02; S.pitch = 0.06; }
    else if (view === 'top') { S.yaw = 0; S.pitch = 1.05; }
  }

  // 初始化：先同步理论瞄点，再首绘
  applyAimQuery();
  ['aimDist', 'aimHigh', 'aimV0', 'aimWind', 'aimAimY', 'aimAimX'].forEach(function (id) {
    const inp = el(id);
    if (!inp) return;
    if (id === 'aimDist') S.dist = Number(inp.value);
    if (id === 'aimHigh') S.high = Number(inp.value) / 100;
    if (id === 'aimV0') S.v0 = Number(inp.value);
    if (id === 'aimWind') S.wind = Number(inp.value);
    if (id === 'aimAimY') S.aimY = Number(inp.value) / 100;
    if (id === 'aimAimX') S.aimX = Number(inp.value) / 100;
  });
  // URL 改过 value 后，把 output 文本同步一遍
  const outMap = {
    aimDist: ['aimDistOut', function (v) { return v + ' m'; }],
    aimHigh: ['aimHighOut', function (v) { return (v > 0 ? '+' : '') + v + ' cm'; }],
    aimV0: ['aimV0Out', function (v) { return v + ' m/s'; }],
    aimWind: ['aimWindOut', function (v) {
      return v === 0 ? '无风' : (v > 0 ? '右风 ' : '左风 ') + Math.abs(v) + ' m/s';
    }],
    aimAimY: ['aimAimYOut', function (v) { return (v > 0 ? '+' : '') + v + ' cm'; }],
    aimAimX: ['aimAimXOut', function (v) {
      return v === 0 ? '0 cm' : (v > 0 ? '右 ' : '左 ') + Math.abs(v) + ' cm';
    }]
  };
  Object.keys(outMap).forEach(function (id) {
    const inp = el(id), o = el(outMap[id][0]);
    if (inp && o) o.textContent = outMap[id][1](Number(inp.value));
  });

  const keepAim = (function () {
    let q; try { q = new URLSearchParams(location.search); } catch (e) { return false; }
    return q.get('aaim') !== null || q.get('aaimx') !== null;
  })();
  if (!keepAim) syncAimToCorrect();

  // ?apull=dx,dy 预置一次拉弓（分享 / 截图核对用）；?afire=1 载入即发射
  (function () {
    let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    const raw = q.get('apull');
    if (raw) {
      const a = raw.split(',');
      const px = Number(a[0]), py = Number(a[1]);
      if (isFinite(px) && isFinite(py)) {
        setPull(px, py, { ax: S.aimX, ay: S.aimY });
      }
    }
    if (q.get('afire') === '1') {
      setTimeout(function () { if (!shot.active) fire(); }, 120);
    }
  })();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fit);
  } else {
    fit();
  }
})();
