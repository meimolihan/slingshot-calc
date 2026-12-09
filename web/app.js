/* ============================================================
   弹弓皮筋助手 · 前端逻辑
   数据优先从 /api/config 获取；离线直接打开时使用内置兜底数据
   ============================================================ */

(function () {
  'use strict';

  /* ---- 兜底数据（由 /api/config 生成，勿手改） ---- */
  /* FALLBACK:START */
  const FALLBACK = {
    "allowance": 2,
    "bands": [
      {
        "name": "短拉",
        "min": 50,
        "max": 80.5,
        "center": 77,
        "anchor": "皮兜贴颧骨 / 嘴角",
        "desc": "行程短、出速快，后手靠面部骨骼定位最稳，适合快速连射与 15m 内"
      },
      {
        "name": "中拉",
        "min": 80.5,
        "max": 94.5,
        "center": 89,
        "anchor": "皮兜过耳后（乳突）",
        "desc": "威力与精度最平衡，竞技与狩猎主流，新手建议从中拉入门"
      },
      {
        "name": "大拉",
        "min": 94.5,
        "max": 118,
        "center": 112,
        "anchor": "皮兜拉至肩后 / 手臂近伸直",
        "desc": "加速行程长、初速高，对背肌与动作一致性要求高，皮筋消耗更快"
      },
      {
        "name": "满拉",
        "min": 118,
        "max": 175,
        "center": 139,
        "anchor": "双臂完全展开、后手不靠位（悬空）",
        "desc": "前手后手都伸直、无骨骼靠位，行程与初速上限最高；皮筋长期贴极限、寿命最短，精度最依赖动作一致性"
      }
    ],
    "clayOffset": 2,
    "defaultTaper": "2012",
    "handOffset": 13,
    "personal": {
      "short": 77,
      "mid": 89,
      "long": 112,
      "full": 139
    },
    "personalFactors": {
      "full": 0.7808988764044944,
      "long": 0.6292134831460674,
      "mid": 0.5,
      "short": 0.43258426966292135
    },
    "ratioCeil": 6.3,
    "ratioFloor": 5,
    "ratioTables": {
      "2010": [
        {
          "thick": 0.45,
          "ratio": 6.3
        },
        {
          "thick": 0.5,
          "ratio": 6.2
        },
        {
          "thick": 0.55,
          "ratio": 6
        },
        {
          "thick": 0.6,
          "ratio": 5.9
        },
        {
          "thick": 0.65,
          "ratio": 5.7
        },
        {
          "thick": 0.7,
          "ratio": 5.6
        },
        {
          "thick": 0.75,
          "ratio": 5.4
        },
        {
          "thick": 0.8,
          "ratio": 5.3
        },
        {
          "thick": 0.9,
          "ratio": 5.2
        },
        {
          "thick": 1,
          "ratio": 5.2
        },
        {
          "thick": 1.1,
          "ratio": 5.2
        },
        {
          "thick": 1.2,
          "ratio": 5.2
        }
      ],
      "2012": [
        {
          "thick": 0.45,
          "ratio": 6.2
        },
        {
          "thick": 0.5,
          "ratio": 6
        },
        {
          "thick": 0.55,
          "ratio": 5.8
        },
        {
          "thick": 0.6,
          "ratio": 5.7
        },
        {
          "thick": 0.65,
          "ratio": 5.5
        },
        {
          "thick": 0.7,
          "ratio": 5.4
        },
        {
          "thick": 0.75,
          "ratio": 5.2
        },
        {
          "thick": 0.8,
          "ratio": 5.1
        },
        {
          "thick": 0.9,
          "ratio": 5
        },
        {
          "thick": 1,
          "ratio": 5
        },
        {
          "thick": 1.1,
          "ratio": 5
        },
        {
          "thick": 1.2,
          "ratio": 5
        }
      ],
      "2513": [
        {
          "thick": 0.45,
          "ratio": 5.8
        },
        {
          "thick": 0.5,
          "ratio": 5.6
        },
        {
          "thick": 0.55,
          "ratio": 5.4
        },
        {
          "thick": 0.6,
          "ratio": 5.3
        },
        {
          "thick": 0.65,
          "ratio": 5.1
        },
        {
          "thick": 0.7,
          "ratio": 5
        },
        {
          "thick": 0.75,
          "ratio": 5
        },
        {
          "thick": 0.8,
          "ratio": 5
        },
        {
          "thick": 0.9,
          "ratio": 5
        },
        {
          "thick": 1,
          "ratio": 5
        },
        {
          "thick": 1.1,
          "ratio": 5
        },
        {
          "thick": 1.2,
          "ratio": 5
        }
      ],
      "2515": [
        {
          "thick": 0.45,
          "ratio": 5.6
        },
        {
          "thick": 0.5,
          "ratio": 5.4
        },
        {
          "thick": 0.55,
          "ratio": 5.2
        },
        {
          "thick": 0.6,
          "ratio": 5.1
        },
        {
          "thick": 0.65,
          "ratio": 5
        },
        {
          "thick": 0.7,
          "ratio": 5
        },
        {
          "thick": 0.75,
          "ratio": 5
        },
        {
          "thick": 0.8,
          "ratio": 5
        },
        {
          "thick": 0.9,
          "ratio": 5
        },
        {
          "thick": 1,
          "ratio": 5
        },
        {
          "thick": 1.1,
          "ratio": 5
        },
        {
          "thick": 1.2,
          "ratio": 5
        }
      ]
    },
    "specTables": {
      "2010": [
        {
          "thick": 0.45,
          "band": "短拉",
          "taper": "2010",
          "cut": 14.2,
          "tied": 12.2,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7珠"
        },
        {
          "thick": 0.45,
          "band": "中拉",
          "taper": "2010",
          "cut": 16.1,
          "tied": 14.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "7珠"
        },
        {
          "thick": 0.45,
          "band": "大拉",
          "taper": "2010",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "7.5珠"
        },
        {
          "thick": 0.45,
          "band": "满拉",
          "taper": "2010",
          "cut": 24.1,
          "tied": 22.1,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "8珠"
        },
        {
          "thick": 0.5,
          "band": "短拉",
          "taper": "2010",
          "cut": 14.4,
          "tied": 12.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7珠"
        },
        {
          "thick": 0.5,
          "band": "中拉",
          "taper": "2010",
          "cut": 16.4,
          "tied": 14.4,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "7.5珠"
        },
        {
          "thick": 0.5,
          "band": "大拉",
          "taper": "2010",
          "cut": 20.1,
          "tied": 18.1,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "8珠"
        },
        {
          "thick": 0.5,
          "band": "满拉",
          "taper": "2010",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "8.5珠"
        },
        {
          "thick": 0.55,
          "band": "短拉",
          "taper": "2010",
          "cut": 14.8,
          "tied": 12.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7-7.5珠"
        },
        {
          "thick": 0.55,
          "band": "中拉",
          "taper": "2010",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "7.5珠"
        },
        {
          "thick": 0.55,
          "band": "大拉",
          "taper": "2010",
          "cut": 20.7,
          "tied": 18.7,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "8.5珠"
        },
        {
          "thick": 0.55,
          "band": "满拉",
          "taper": "2010",
          "cut": 25.2,
          "tied": 23.2,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9珠"
        },
        {
          "thick": 0.6,
          "band": "短拉",
          "taper": "2010",
          "cut": 15.1,
          "tied": 13.1,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7.5-8珠"
        },
        {
          "thick": 0.6,
          "band": "中拉",
          "taper": "2010",
          "cut": 17.1,
          "tied": 15.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8珠"
        },
        {
          "thick": 0.6,
          "band": "大拉",
          "taper": "2010",
          "cut": 21,
          "tied": 19,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9珠"
        },
        {
          "thick": 0.6,
          "band": "满拉",
          "taper": "2010",
          "cut": 25.6,
          "tied": 23.6,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9.5珠"
        },
        {
          "thick": 0.65,
          "band": "短拉",
          "taper": "2010",
          "cut": 15.5,
          "tied": 13.5,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8珠"
        },
        {
          "thick": 0.65,
          "band": "中拉",
          "taper": "2010",
          "cut": 17.6,
          "tied": 15.6,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8.5珠"
        },
        {
          "thick": 0.65,
          "band": "大拉",
          "taper": "2010",
          "cut": 21.6,
          "tied": 19.6,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9-9.5珠"
        },
        {
          "thick": 0.65,
          "band": "满拉",
          "taper": "2010",
          "cut": 26.4,
          "tied": 24.4,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9.5-10珠"
        },
        {
          "thick": 0.7,
          "band": "短拉",
          "taper": "2010",
          "cut": 15.8,
          "tied": 13.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8-8.5珠"
        },
        {
          "thick": 0.7,
          "band": "中拉",
          "taper": "2010",
          "cut": 17.9,
          "tied": 15.9,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9珠"
        },
        {
          "thick": 0.7,
          "band": "大拉",
          "taper": "2010",
          "cut": 22,
          "tied": 20,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9.5珠"
        },
        {
          "thick": 0.7,
          "band": "满拉",
          "taper": "2010",
          "cut": 26.8,
          "tied": 24.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10珠"
        },
        {
          "thick": 0.75,
          "band": "短拉",
          "taper": "2010",
          "cut": 16.3,
          "tied": 14.3,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8.5珠"
        },
        {
          "thick": 0.75,
          "band": "中拉",
          "taper": "2010",
          "cut": 18.5,
          "tied": 16.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9-9.5珠"
        },
        {
          "thick": 0.75,
          "band": "大拉",
          "taper": "2010",
          "cut": 22.7,
          "tied": 20.7,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10珠"
        },
        {
          "thick": 0.75,
          "band": "满拉",
          "taper": "2010",
          "cut": 27.7,
          "tied": 25.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10.5珠"
        },
        {
          "thick": 0.8,
          "band": "短拉",
          "taper": "2010",
          "cut": 16.5,
          "tied": 14.5,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.8,
          "band": "中拉",
          "taper": "2010",
          "cut": 18.8,
          "tied": 16.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.8,
          "band": "大拉",
          "taper": "2010",
          "cut": 23.1,
          "tied": 21.1,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10.5珠"
        },
        {
          "thick": 0.8,
          "band": "满拉",
          "taper": "2010",
          "cut": 28.2,
          "tied": 26.2,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11珠"
        },
        {
          "thick": 0.9,
          "band": "短拉",
          "taper": "2010",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9珠"
        },
        {
          "thick": 0.9,
          "band": "中拉",
          "taper": "2010",
          "cut": 19.1,
          "tied": 17.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10珠"
        },
        {
          "thick": 0.9,
          "band": "大拉",
          "taper": "2010",
          "cut": 23.5,
          "tied": 21.5,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10.5珠"
        },
        {
          "thick": 0.9,
          "band": "满拉",
          "taper": "2010",
          "cut": 28.7,
          "tied": 26.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11珠"
        },
        {
          "thick": 1,
          "band": "短拉",
          "taper": "2010",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9.5珠"
        },
        {
          "thick": 1,
          "band": "中拉",
          "taper": "2010",
          "cut": 19.1,
          "tied": 17.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10珠"
        },
        {
          "thick": 1,
          "band": "大拉",
          "taper": "2010",
          "cut": 23.5,
          "tied": 21.5,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11珠"
        },
        {
          "thick": 1,
          "band": "满拉",
          "taper": "2010",
          "cut": 28.7,
          "tied": 26.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5珠"
        },
        {
          "thick": 1.1,
          "band": "短拉",
          "taper": "2010",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10珠"
        },
        {
          "thick": 1.1,
          "band": "中拉",
          "taper": "2010",
          "cut": 19.1,
          "tied": 17.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10.5珠"
        },
        {
          "thick": 1.1,
          "band": "大拉",
          "taper": "2010",
          "cut": 23.5,
          "tied": 21.5,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5珠"
        },
        {
          "thick": 1.1,
          "band": "满拉",
          "taper": "2010",
          "cut": 28.7,
          "tied": 26.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12珠"
        },
        {
          "thick": 1.2,
          "band": "短拉",
          "taper": "2010",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10.5珠"
        },
        {
          "thick": 1.2,
          "band": "中拉",
          "taper": "2010",
          "cut": 19.1,
          "tied": 17.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11珠"
        },
        {
          "thick": 1.2,
          "band": "大拉",
          "taper": "2010",
          "cut": 23.5,
          "tied": 21.5,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5-12珠"
        },
        {
          "thick": 1.2,
          "band": "满拉",
          "taper": "2010",
          "cut": 28.7,
          "tied": 26.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12-12.5珠"
        }
      ],
      "2012": [
        {
          "thick": 0.45,
          "band": "短拉",
          "taper": "2012",
          "cut": 14.4,
          "tied": 12.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7珠"
        },
        {
          "thick": 0.45,
          "band": "中拉",
          "taper": "2012",
          "cut": 16.4,
          "tied": 14.4,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "7.5珠"
        },
        {
          "thick": 0.45,
          "band": "大拉",
          "taper": "2012",
          "cut": 20.1,
          "tied": 18.1,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "8珠"
        },
        {
          "thick": 0.45,
          "band": "满拉",
          "taper": "2012",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "8.5珠"
        },
        {
          "thick": 0.5,
          "band": "短拉",
          "taper": "2012",
          "cut": 14.8,
          "tied": 12.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7.5珠"
        },
        {
          "thick": 0.5,
          "band": "中拉",
          "taper": "2012",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8珠"
        },
        {
          "thick": 0.5,
          "band": "大拉",
          "taper": "2012",
          "cut": 20.7,
          "tied": 18.7,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "8.5珠"
        },
        {
          "thick": 0.5,
          "band": "满拉",
          "taper": "2012",
          "cut": 25.2,
          "tied": 23.2,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9珠"
        },
        {
          "thick": 0.55,
          "band": "短拉",
          "taper": "2012",
          "cut": 15.3,
          "tied": 13.3,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7.5-8珠"
        },
        {
          "thick": 0.55,
          "band": "中拉",
          "taper": "2012",
          "cut": 17.3,
          "tied": 15.3,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8珠"
        },
        {
          "thick": 0.55,
          "band": "大拉",
          "taper": "2012",
          "cut": 21.3,
          "tied": 19.3,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9珠"
        },
        {
          "thick": 0.55,
          "band": "满拉",
          "taper": "2012",
          "cut": 26,
          "tied": 24,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9.5珠"
        },
        {
          "thick": 0.6,
          "band": "短拉",
          "taper": "2012",
          "cut": 15.5,
          "tied": 13.5,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8-8.5珠"
        },
        {
          "thick": 0.6,
          "band": "中拉",
          "taper": "2012",
          "cut": 17.6,
          "tied": 15.6,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.6,
          "band": "大拉",
          "taper": "2012",
          "cut": 21.6,
          "tied": 19.6,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9.5珠"
        },
        {
          "thick": 0.6,
          "band": "满拉",
          "taper": "2012",
          "cut": 26.4,
          "tied": 24.4,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10珠"
        },
        {
          "thick": 0.65,
          "band": "短拉",
          "taper": "2012",
          "cut": 16,
          "tied": 14,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8.5珠"
        },
        {
          "thick": 0.65,
          "band": "中拉",
          "taper": "2012",
          "cut": 18.2,
          "tied": 16.2,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9珠"
        },
        {
          "thick": 0.65,
          "band": "大拉",
          "taper": "2012",
          "cut": 22.4,
          "tied": 20.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9.5-10珠"
        },
        {
          "thick": 0.65,
          "band": "满拉",
          "taper": "2012",
          "cut": 27.3,
          "tied": 25.3,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10-10.5珠"
        },
        {
          "thick": 0.7,
          "band": "短拉",
          "taper": "2012",
          "cut": 16.3,
          "tied": 14.3,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.7,
          "band": "中拉",
          "taper": "2012",
          "cut": 18.5,
          "tied": 16.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.7,
          "band": "大拉",
          "taper": "2012",
          "cut": 22.7,
          "tied": 20.7,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10珠"
        },
        {
          "thick": 0.7,
          "band": "满拉",
          "taper": "2012",
          "cut": 27.7,
          "tied": 25.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10.5珠"
        },
        {
          "thick": 0.75,
          "band": "短拉",
          "taper": "2012",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9珠"
        },
        {
          "thick": 0.75,
          "band": "中拉",
          "taper": "2012",
          "cut": 19.1,
          "tied": 17.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9.5-10珠"
        },
        {
          "thick": 0.75,
          "band": "大拉",
          "taper": "2012",
          "cut": 23.5,
          "tied": 21.5,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10.5珠"
        },
        {
          "thick": 0.75,
          "band": "满拉",
          "taper": "2012",
          "cut": 28.7,
          "tied": 26.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11珠"
        },
        {
          "thick": 0.8,
          "band": "短拉",
          "taper": "2012",
          "cut": 17.1,
          "tied": 15.1,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9-9.5珠"
        },
        {
          "thick": 0.8,
          "band": "中拉",
          "taper": "2012",
          "cut": 19.5,
          "tied": 17.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10珠"
        },
        {
          "thick": 0.8,
          "band": "大拉",
          "taper": "2012",
          "cut": 24,
          "tied": 22,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11珠"
        },
        {
          "thick": 0.8,
          "band": "满拉",
          "taper": "2012",
          "cut": 29.3,
          "tied": 27.3,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5珠"
        },
        {
          "thick": 0.9,
          "band": "短拉",
          "taper": "2012",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.9,
          "band": "中拉",
          "taper": "2012",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10.5珠"
        },
        {
          "thick": 0.9,
          "band": "大拉",
          "taper": "2012",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11珠"
        },
        {
          "thick": 0.9,
          "band": "满拉",
          "taper": "2012",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5珠"
        },
        {
          "thick": 1,
          "band": "短拉",
          "taper": "2012",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10珠"
        },
        {
          "thick": 1,
          "band": "中拉",
          "taper": "2012",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10.5-11珠"
        },
        {
          "thick": 1,
          "band": "大拉",
          "taper": "2012",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5珠"
        },
        {
          "thick": 1,
          "band": "满拉",
          "taper": "2012",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12珠"
        },
        {
          "thick": 1.1,
          "band": "短拉",
          "taper": "2012",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10.5珠"
        },
        {
          "thick": 1.1,
          "band": "中拉",
          "taper": "2012",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11珠"
        },
        {
          "thick": 1.1,
          "band": "大拉",
          "taper": "2012",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12珠"
        },
        {
          "thick": 1.1,
          "band": "满拉",
          "taper": "2012",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12.5珠"
        },
        {
          "thick": 1.2,
          "band": "短拉",
          "taper": "2012",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "11珠"
        },
        {
          "thick": 1.2,
          "band": "中拉",
          "taper": "2012",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11.5珠"
        },
        {
          "thick": 1.2,
          "band": "大拉",
          "taper": "2012",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12-12.5珠"
        },
        {
          "thick": 1.2,
          "band": "满拉",
          "taper": "2012",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12.5-13珠"
        }
      ],
      "2513": [
        {
          "thick": 0.45,
          "band": "短拉",
          "taper": "2513",
          "cut": 15.3,
          "tied": 13.3,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7-7.5珠"
        },
        {
          "thick": 0.45,
          "band": "中拉",
          "taper": "2513",
          "cut": 17.3,
          "tied": 15.3,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "7.5珠"
        },
        {
          "thick": 0.45,
          "band": "大拉",
          "taper": "2513",
          "cut": 21.3,
          "tied": 19.3,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "8-8.5珠"
        },
        {
          "thick": 0.45,
          "band": "满拉",
          "taper": "2513",
          "cut": 26,
          "tied": 24,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.5,
          "band": "短拉",
          "taper": "2513",
          "cut": 15.8,
          "tied": 13.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7.5-8珠"
        },
        {
          "thick": 0.5,
          "band": "中拉",
          "taper": "2513",
          "cut": 17.9,
          "tied": 15.9,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8-8.5珠"
        },
        {
          "thick": 0.5,
          "band": "大拉",
          "taper": "2513",
          "cut": 22,
          "tied": 20,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9珠"
        },
        {
          "thick": 0.5,
          "band": "满拉",
          "taper": "2513",
          "cut": 26.8,
          "tied": 24.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9.5珠"
        },
        {
          "thick": 0.55,
          "band": "短拉",
          "taper": "2513",
          "cut": 16.3,
          "tied": 14.3,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8-8.5珠"
        },
        {
          "thick": 0.55,
          "band": "中拉",
          "taper": "2513",
          "cut": 18.5,
          "tied": 16.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8.5珠"
        },
        {
          "thick": 0.55,
          "band": "大拉",
          "taper": "2513",
          "cut": 22.7,
          "tied": 20.7,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9.5珠"
        },
        {
          "thick": 0.55,
          "band": "满拉",
          "taper": "2513",
          "cut": 27.7,
          "tied": 25.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10珠"
        },
        {
          "thick": 0.6,
          "band": "短拉",
          "taper": "2513",
          "cut": 16.5,
          "tied": 14.5,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8.5珠"
        },
        {
          "thick": 0.6,
          "band": "中拉",
          "taper": "2513",
          "cut": 18.8,
          "tied": 16.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9珠"
        },
        {
          "thick": 0.6,
          "band": "大拉",
          "taper": "2513",
          "cut": 23.1,
          "tied": 21.1,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10珠"
        },
        {
          "thick": 0.6,
          "band": "满拉",
          "taper": "2513",
          "cut": 28.2,
          "tied": 26.2,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10.5珠"
        },
        {
          "thick": 0.65,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.1,
          "tied": 15.1,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9珠"
        },
        {
          "thick": 0.65,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.5,
          "tied": 17.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.65,
          "band": "大拉",
          "taper": "2513",
          "cut": 24,
          "tied": 22,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10.5珠"
        },
        {
          "thick": 0.65,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.3,
          "tied": 27.3,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11珠"
        },
        {
          "thick": 0.7,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9-9.5珠"
        },
        {
          "thick": 0.7,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.7,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10.5-11珠"
        },
        {
          "thick": 0.7,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11-11.5珠"
        },
        {
          "thick": 0.75,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.75,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10珠"
        },
        {
          "thick": 0.75,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11珠"
        },
        {
          "thick": 0.75,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5珠"
        },
        {
          "thick": 0.8,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9.5-10珠"
        },
        {
          "thick": 0.8,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10-10.5珠"
        },
        {
          "thick": 0.8,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11-11.5珠"
        },
        {
          "thick": 0.8,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5-12珠"
        },
        {
          "thick": 0.9,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10-10.5珠"
        },
        {
          "thick": 0.9,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10.5-11珠"
        },
        {
          "thick": 0.9,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5珠"
        },
        {
          "thick": 0.9,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12珠"
        },
        {
          "thick": 1,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10.5-11珠"
        },
        {
          "thick": 1,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11-11.5珠"
        },
        {
          "thick": 1,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5-12珠"
        },
        {
          "thick": 1,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12-12.5珠"
        },
        {
          "thick": 1.1,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "11-11.5珠"
        },
        {
          "thick": 1.1,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11.5珠"
        },
        {
          "thick": 1.1,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12珠"
        },
        {
          "thick": 1.1,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12.5珠"
        },
        {
          "thick": 1.2,
          "band": "短拉",
          "taper": "2513",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "11.5珠"
        },
        {
          "thick": 1.2,
          "band": "中拉",
          "taper": "2513",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11.5-12珠"
        },
        {
          "thick": 1.2,
          "band": "大拉",
          "taper": "2513",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12.5珠"
        },
        {
          "thick": 1.2,
          "band": "满拉",
          "taper": "2513",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "13珠"
        }
      ],
      "2515": [
        {
          "thick": 0.45,
          "band": "短拉",
          "taper": "2515",
          "cut": 15.8,
          "tied": 13.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "7.5-8珠"
        },
        {
          "thick": 0.45,
          "band": "中拉",
          "taper": "2515",
          "cut": 17.9,
          "tied": 15.9,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8珠"
        },
        {
          "thick": 0.45,
          "band": "大拉",
          "taper": "2515",
          "cut": 22,
          "tied": 20,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.45,
          "band": "满拉",
          "taper": "2515",
          "cut": 26.8,
          "tied": 24.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "9-9.5珠"
        },
        {
          "thick": 0.5,
          "band": "短拉",
          "taper": "2515",
          "cut": 16.3,
          "tied": 14.3,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8-8.5珠"
        },
        {
          "thick": 0.5,
          "band": "中拉",
          "taper": "2515",
          "cut": 18.5,
          "tied": 16.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.5,
          "band": "大拉",
          "taper": "2515",
          "cut": 22.7,
          "tied": 20.7,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "9.5珠"
        },
        {
          "thick": 0.5,
          "band": "满拉",
          "taper": "2515",
          "cut": 27.7,
          "tied": 25.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10珠"
        },
        {
          "thick": 0.55,
          "band": "短拉",
          "taper": "2515",
          "cut": 16.8,
          "tied": 14.8,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "8.5-9珠"
        },
        {
          "thick": 0.55,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.1,
          "tied": 17.1,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9珠"
        },
        {
          "thick": 0.55,
          "band": "大拉",
          "taper": "2515",
          "cut": 23.5,
          "tied": 21.5,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10珠"
        },
        {
          "thick": 0.55,
          "band": "满拉",
          "taper": "2515",
          "cut": 28.7,
          "tied": 26.7,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "10.5珠"
        },
        {
          "thick": 0.6,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.1,
          "tied": 15.1,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9珠"
        },
        {
          "thick": 0.6,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.5,
          "tied": 17.5,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.6,
          "band": "大拉",
          "taper": "2515",
          "cut": 24,
          "tied": 22,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "10.5珠"
        },
        {
          "thick": 0.6,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.3,
          "tied": 27.3,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11珠"
        },
        {
          "thick": 0.65,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9.5珠"
        },
        {
          "thick": 0.65,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10珠"
        },
        {
          "thick": 0.65,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11珠"
        },
        {
          "thick": 0.65,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5珠"
        },
        {
          "thick": 0.7,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "9.5-10珠"
        },
        {
          "thick": 0.7,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10珠"
        },
        {
          "thick": 0.7,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11-11.5珠"
        },
        {
          "thick": 0.7,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "11.5-12珠"
        },
        {
          "thick": 0.75,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10珠"
        },
        {
          "thick": 0.75,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10.5珠"
        },
        {
          "thick": 0.75,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5珠"
        },
        {
          "thick": 0.75,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12珠"
        },
        {
          "thick": 0.8,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10-10.5珠"
        },
        {
          "thick": 0.8,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "10.5-11珠"
        },
        {
          "thick": 0.8,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "11.5-12珠"
        },
        {
          "thick": 0.8,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12-12.5珠"
        },
        {
          "thick": 0.9,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "10.5-11珠"
        },
        {
          "thick": 0.9,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11-11.5珠"
        },
        {
          "thick": 0.9,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12珠"
        },
        {
          "thick": 0.9,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12.5珠"
        },
        {
          "thick": 1,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "11-11.5珠"
        },
        {
          "thick": 1,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "11.5-12珠"
        },
        {
          "thick": 1,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12-12.5珠"
        },
        {
          "thick": 1,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "12.5-13珠"
        },
        {
          "thick": 1.1,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "11.5-12珠"
        },
        {
          "thick": 1.1,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "12珠"
        },
        {
          "thick": 1.1,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "12.5珠"
        },
        {
          "thick": 1.1,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "13珠"
        },
        {
          "thick": 1.2,
          "band": "短拉",
          "taper": "2515",
          "cut": 17.4,
          "tied": 15.4,
          "drawMin": 50,
          "drawMax": 80.5,
          "ball": "12珠"
        },
        {
          "thick": 1.2,
          "band": "中拉",
          "taper": "2515",
          "cut": 19.8,
          "tied": 17.8,
          "drawMin": 80.5,
          "drawMax": 94.5,
          "ball": "12-12.5珠"
        },
        {
          "thick": 1.2,
          "band": "大拉",
          "taper": "2515",
          "cut": 24.4,
          "tied": 22.4,
          "drawMin": 94.5,
          "drawMax": 118,
          "ball": "13珠"
        },
        {
          "thick": 1.2,
          "band": "满拉",
          "taper": "2515",
          "cut": 29.8,
          "tied": 27.8,
          "drawMin": 118,
          "drawMax": 175,
          "ball": "13珠"
        }
      ]
    },
    "tapers": [
      {
        "code": "2012",
        "wide": 20,
        "narrow": 12,
        "areaFactor": 1,
        "ratioMin": 5,
        "ratioMax": 6.2,
        "note": "通用锥度，拉力与寿命均衡，数据最完整",
        "calculated": true
      },
      {
        "code": "2010",
        "wide": 20,
        "narrow": 10,
        "areaFactor": 0.94,
        "ratioMin": 5.2,
        "ratioMax": 6.3,
        "note": "窄端更细，截面积小 6%，同厚度略短裁切、初速更高",
        "calculated": true
      },
      {
        "code": "2513",
        "wide": 25,
        "narrow": 13,
        "areaFactor": 1.19,
        "ratioMin": 5,
        "ratioMax": 5.8,
        "note": "宽端 25 / 窄端 13，截面积约 1.19 倍，配大珠与大拉",
        "calculated": true
      },
      {
        "code": "2515",
        "wide": 25,
        "narrow": 15,
        "areaFactor": 1.25,
        "ratioMin": 5,
        "ratioMax": 5.6,
        "note": "加宽锥度，同厚度截面积 +25%，同拉力需更长皮筋",
        "calculated": true
      },
      {
        "code": "1810",
        "wide": 18,
        "narrow": 10,
        "areaFactor": 0.88,
        "ratioMin": 0,
        "ratioMax": 0,
        "note": "轻量锥度，适合薄皮筋与小珠",
        "calculated": false
      },
      {
        "code": "直条",
        "wide": 20,
        "narrow": 20,
        "areaFactor": 1.25,
        "ratioMin": 0,
        "ratioMax": 0,
        "note": "无锥度，耐用但初速低",
        "calculated": false
      }
    ],
    "tieLoss": 2,
    "version": "1.0.5"
  }
  /* FALLBACK:END */

  const MIN_DRAW = 50;
  const MAX_DRAW = 175;

  let CONFIG = FALLBACK;
  let API_OK = false;

  const state = {
    draw: 89,
    thick: 0.60,
    ratioOverride: 0,
    taper: '2012',
    personal: { short: 77, mid: 89, long: 112, full: 139 },
    height: null
  };

  /* ---------------- 取数 ---------------- */
  function taperDef(code) {
    const list = CONFIG.tapers || [];
    return list.find((t) => t.code === code) ||
      { code: code, wide: 0, narrow: 0, ratioMin: 5, ratioMax: 6, note: '' };
  }

  function taperCodes() {
    return (CONFIG.tapers || []).filter((t) => t.calculated).map((t) => t.code);
  }

  function ratioRows(code) {
    return ((CONFIG.ratioTables || {})[code || state.taper]) || [];
  }

  function specRows(code) {
    return ((CONFIG.specTables || {})[code || state.taper]) || [];
  }

  function ratioIn(code, thick) {
    const row = ratioRows(code).find((r) => Math.abs(r.thick - thick) < 1e-9);
    return row ? row.ratio : 0;
  }

  function bandOf(draw) {
    for (const b of CONFIG.bands) {
      if (draw < b.max) return b;
    }
    return CONFIG.bands[CONFIG.bands.length - 1];
  }

  /* ---------------- 工具函数 ---------------- */
  const $ = (id) => document.getElementById(id);
  const round1 = (v) => Math.round(v * 10) / 10;

  function fmt(v, forceOne) {
    if (!isFinite(v)) return '--';
    const r = Number(Number(v).toFixed(1));
    if (!forceOne && Number.isInteger(r)) return String(r);
    return r.toFixed(1);
  }

  function bandClass(name) {
    if (name === '短拉') return 'short';
    if (name === '中拉') return 'mid';
    if (name === '满拉') return 'full';
    return 'long';
  }

  function ratioFor(thick) {
    if (state.ratioOverride > 0) return state.ratioOverride;
    return ratioIn(state.taper, thick);
  }

  function cutLength(draw, ratio) {
    if (!ratio || ratio <= 0) return 0;
    return round1(draw / ratio + CONFIG.allowance);
  }

  function tiedLength(cut) {
    return cut > 0 ? round1(cut - CONFIG.tieLoss) : 0;
  }

  function specOf(thick, bandName) {
    return specRows().find(
      (s) => s.band === bandName && Math.abs(s.thick - thick) < 1e-9
    );
  }

  function ballOf(thick, bandName) {
    const row = specOf(thick, bandName);
    return row ? row.ball : '--';
  }

  /* 钢珠规格随实际拉距修正：储能 ∝ 拉距 → 直径 ∝ 拉距^(1/3) */
  function ballScaleAt(draw, center) {
    if (!(draw > 0) || !(center > 0)) return 1;
    return Math.cbrt(draw / center);
  }

  function adjustBall(label, scale) {
    if (!label || label === '--' || !(scale > 0)) return label;
    const s = String(label).replace(/珠/g, '').trim();
    const parts = s.split('-');
    let lo = parseFloat(parts[0]);
    let hi = parts.length > 1 ? parseFloat(parts[1]) : lo;
    if (!isFinite(lo) || !isFinite(hi)) return label;
    const q = function (v) {
      let r = Math.round(v * 2) / 2;
      if (r < 6) r = 6;
      if (r > 13) r = 13;
      return r;
    };
    lo = q(lo * scale);
    hi = q(hi * scale);
    return lo === hi ? mmText(lo) + '珠' : mmText(lo) + '-' + mmText(hi) + '珠';
  }

  /* 按你的实际拉距算出的钢珠规格 */
  function ballAt(thick, band, draw) {
    const base = ballOf(thick, band.name);
    return adjustBall(base, ballScaleAt(draw, band.center));
  }

  /* 泥丸规格 = 钢珠规格 + 2mm */
  const CLAY_OFFSET = () => Number(CONFIG.clayOffset) || 2;

  function mmText(v) {
    return Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1);
  }

  function clayOf(steel) {
    if (!steel || steel === '--') return '--';
    const s = String(steel).replace(/珠/g, '').trim();
    const parts = s.split('-');
    let lo = parseFloat(parts[0]);
    let hi = parts.length > 1 ? parseFloat(parts[1]) : lo;
    if (!isFinite(lo) || !isFinite(hi)) return '--';
    lo += CLAY_OFFSET();
    hi += CLAY_OFFSET();
    return lo === hi ? mmText(lo) + '珠' : mmText(lo) + '-' + mmText(hi) + '珠';
  }

  function clampDraw(v) {
    if (!isFinite(v)) return state.draw;
    return Math.min(MAX_DRAW, Math.max(MIN_DRAW, round1(v)));
  }

  // 档位典型拉距下、该厚度的裁切
  function centerCut(code, thick, band) {
    const ratio = ratioIn(code, thick);
    if (!ratio || !band) return 0;
    return round1(band.center / ratio + CONFIG.allowance);
  }

  /* ---------------- 渲染：拉距 ---------------- */
  function paintSlider() {
    const pct = ((state.draw - MIN_DRAW) / (MAX_DRAW - MIN_DRAW)) * 100;
    $('drawRange').style.background =
      'linear-gradient(90deg, var(--brand) 0%, var(--brand) ' + pct + '%,' +
      ' var(--line-strong) ' + pct + '%, var(--line-strong) 100%)';
    const mark = $('brMark');
    if (mark) mark.style.left = pct + '%';
    const cur = bandOf(state.draw);
    document.querySelectorAll('#bandRuler .br-seg').forEach(function (s) {
      s.classList.toggle('is-on', s.dataset.band === cur.name);
    });
  }

  // 档位标尺：按真实区间比例分段，并标出当前拉距
  function renderBandRuler() {
    const span = MAX_DRAW - MIN_DRAW;
    const segs = CONFIG.bands.map(function (b) {
      const from = Math.max(MIN_DRAW, b.min);
      const to = Math.min(MAX_DRAW, b.max);
      const pct = ((to - from) / span) * 100;
      const tail = b.max >= MAX_DRAW;
      const edge = tail ? '≥ ' + fmt(b.min) : fmt(b.min) + '–' + fmt(b.max);
      return (
        '<div class="br-seg br-' + bandClass(b.name) + '" data-band="' + b.name + '" style="flex:' + pct.toFixed(3) + ' 0 0">' +
        '<b>' + b.name + '</b><span>' + edge + '</span>' +
        '</div>'
      );
    }).join('');
    $('bandRuler').innerHTML = segs + '<span class="br-mark" id="brMark"></span>';
  }

  function renderPresets() {
    const p = state.personal;
    const items = [
      ['短拉', p.short],
      ['中拉', p.mid],
      ['大拉', p.long],
      ['满拉', p.full]
    ];
    $('presets').innerHTML = '<span class="presets-label">四档快选</span>' +
      items.map(function (it) {
        const name = it[0], v = it[1];
        return '<button type="button" class="preset" data-draw="' + v + '">' +
          name + ' ' + fmt(v) + '</button>';
      }).join('');
  }

  function paintPresets() {
    document.querySelectorAll('#presets .preset').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.draw) === state.draw);
    });
  }

  /* ---------------- 渲染：个人拉距 ---------------- */
  function fillPersonalInputs() {
    const map = { pShort: state.personal.short, pMid: state.personal.mid, pLong: state.personal.long, pFull: state.personal.full };
    Object.keys(map).forEach(function (id) {
      const el = $(id);
      if (el && document.activeElement !== el) el.value = fmt(map[id]);
    });
  }

  function renderPersonalFoot() {
    const p = state.personal;
    const bands = CONFIG.bands;
    const hand = Number(CONFIG.handOffset) || 13;
    const vals = [p.short, p.mid, p.long, p.full];
    const tips = bands.map(function (b, i) {
      const v = vals[i];
      const d = round1(v - b.center);
      let cmp;
      if (d === 0) cmp = '与典型持平';
      else cmp = (d > 0 ? '比典型 +' : '比典型 −') + fmt(Math.abs(d)) + 'cm';
      return b.name + ' ' + fmt(v) + '（' + cmp + '）';
    });
    let html =
      '手到手（两手指尖）约 <b>' + vals.map(function (v) { return fmt(v + hand); }).join(' / ') +
      ' cm</b>（本站拉距 +' + hand + 'cm）。' +
      '与典型值 ' + bands.map((b) => fmt(b.center)).join(' / ') + ' 相比：' +
      tips.join('，') + '。';

    // 档位名是按成人标定的绝对区间；身材差别大时估算值会落在别的区间，这里明说，避免看起来自相矛盾
    const off = [];
    bands.forEach(function (b, i) {
      const got = bandOf(vals[i]).name;
      if (got !== b.name) {
        off.push(b.name + ' ' + fmt(vals[i]) + 'cm（系统按区间归为' + got + '）');
      }
    });
    if (off.length) {
      const ranges = bands.map(function (b, i) {
        return i === bands.length - 1 ? '≥ ' + fmt(b.min) : fmt(b.min) + '–' + fmt(b.max);
      }).join(' / ');
      html += '<br><span class="p-warn">注意：' + off.join('、') +
        '。档位区间 ' + ranges +
        ' cm 是按成人 178cm 标定的绝对值，个子偏矮四档会整体下移，裁皮筋以厘米数为准。</span>';
    }
    $('personalFoot').innerHTML = html;
  }

  function normalizePersonal(v) {
    const lim = (x, fallback) => {
      const n = Number(x);
      if (!isFinite(n) || n < 40 || n > 180) return fallback;
      return round1(n);
    };
    const d = CONFIG.personal || { short: 77, mid: 89, long: 112, full: 139 };
    return {
      short: lim(v && v.short, d.short),
      mid: lim(v && v.mid, d.mid),
      long: lim(v && v.long, d.long),
      full: lim(v && v.full, d.full)
    };
  }

  function setPersonal(next, persist) {
    state.personal = normalizePersonal(next);
    fillPersonalInputs();
    renderPresets();
    renderPersonalFoot();
    if (persist) {
      try { localStorage.setItem('slingshot-personal-v2', JSON.stringify(state.personal)); } catch (e) { /* ignore */ }
    }
    paintPresets();
  }

  function loadPersonal() {
    // URL 带身高时优先按身高估算（不写本机存储，避免覆盖访问者自己的值）
    if (state.height) {
      const f = CONFIG.personalFactors || { short: 0.4326, mid: 0.5, long: 0.6292, full: 0.7809 };
      setPersonal({
        short: Math.round(state.height * f.short),
        mid: Math.round(state.height * f.mid),
        long: Math.round(state.height * f.long),
        full: Math.round(state.height * f.full)
      }, false);
      if ($('pHeight')) $('pHeight').value = fmt(state.height);
      return;
    }
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('slingshot-personal-v2') || 'null'); } catch (e) { /* ignore */ }
    setPersonal(saved || CONFIG.personal || { short: 77, mid: 89, long: 112, full: 139 }, false);
  }

  function estimateFromHeight() {
    const raw = Number($('pHeight').value);
    if (!isFinite(raw) || raw < 120 || raw > 220) {
      $('personalFoot').innerHTML =
        '<span class="p-warn">请先填一个 120–220 之间的身高（cm），再点「按身高估算」。</span>';
      return;
    }
    state.height = raw;
    const f = CONFIG.personalFactors || { short: 0.4326, mid: 0.5, long: 0.6292, full: 0.7809 };
    const next = {
      short: Math.round(raw * f.short),
      mid: Math.round(raw * f.mid),
      long: Math.round(raw * f.long),
      full: Math.round(raw * f.full)
    };
    setPersonal(next, true);
    renderPersonalFoot();
    $('pHeight').value = fmt(raw);
  }

  /* ---------------- 渲染：结果 ---------------- */
  function renderThickGrid() {
    $('thickGrid').innerHTML = ratioRows()
      .map(function (r) {
        const ratio = ratioFor(r.thick);
        const cut = cutLength(state.draw, ratio);
        const active = Math.abs(r.thick - state.thick) < 1e-9 ? ' active' : '';
        return (
          '<button type="button" class="thick-item' + active + '" data-thick="' + r.thick + '">' +
          '<span class="t-main">' + r.thick.toFixed(2) + '</span>' +
          '<span class="t-sub">' + fmt(cut, true) + 'cm</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderSpecTable(band) {
    const rows = specRows()
      .filter((s) => s.band === band.name)
      .sort((a, b) => a.thick - b.thick);

    const head =
      '<thead><tr>' +
      '<th>厚度 mm</th>' +
      '<th>推荐裁切 · ' + state.taper + '<em>典型 ' + fmt(band.center) + 'cm</em></th>' +
      '<th>按你的拉距算<em>你的 ' + fmt(state.draw) + 'cm</em></th>' +
      '<th>差异</th>' +
      '<th>钢珠</th><th>泥丸</th>' +
      '</tr></thead>';

    const body = rows
      .map(function (s) {
        const ratio = ratioFor(s.thick);
        const calc = cutLength(state.draw, ratio);
        const delta = round1(calc - s.cut);
        const isCurrent = Math.abs(s.thick - state.thick) < 1e-9;
        const dTxt = Math.abs(delta) < 0.05 ? '0' : (delta > 0 ? '+' : '−') + fmt(Math.abs(delta));
        const dCls = Math.abs(delta) >= 1.5 ? ' delta-warn' : '';
        const ball = adjustBall(s.ball, ballScaleAt(state.draw, band.center));
        return (
          '<tr class="' + (isCurrent ? 'is-current' : '') + '">' +
          '<td class="thick-cell">' + s.thick.toFixed(2) + '</td>' +
          '<td class="pair"><b>' + fmt(s.cut) + '</b><span>绑好 ' + fmt(s.tied) + '</span></td>' +
          '<td class="calc pair"><b>' + fmt(calc, true) + '</b><span>绑好 ' + fmt(tiedLength(calc)) + '</span></td>' +
          '<td class="delta' + dCls + '">' + dTxt + '</td>' +
          '<td>' + ball + '</td>' +
          '<td class="clay-cell">' + clayOf(ball) + '</td>' +
          '</tr>'
        );
      })
      .join('');

    $('specTable').innerHTML = head + '<tbody>' + body + '</tbody>';

    const hand = Number(CONFIG.handOffset) || 13;
    $('bandHint').textContent =
      band.name + '（' + state.taper + '）：拉距 ' +
      (band.max >= MAX_DRAW ? '≥ ' + fmt(band.min) : fmt(band.min) + '–' + fmt(band.max)) +
      'cm · 典型 ' + fmt(band.center) + 'cm · 手到手 +' + hand + 'cm';
  }

  function update() {
    const band = bandOf(state.draw);
    const ratio = ratioFor(state.thick);
    const cut = cutLength(state.draw, ratio);
    const tied = tiedLength(cut);

    $('drawVal').textContent = fmt(state.draw);
    $('drawRange').value = state.draw;
    const input = $('drawInput');
    if (document.activeElement !== input) input.value = fmt(state.draw);
    paintSlider();

    const badge = $('bandBadge');
    badge.textContent = band.name;
    badge.className = 'band-badge ' + bandClass(band.name);
    $('bandDesc').textContent = band.desc;
    $('bandRange').textContent = band.anchor;

    $('cutVal').textContent = fmt(cut, true);
    $('tiedVal').textContent = fmt(tied, true);
    const baseBall = ballOf(state.thick, band.name);
    const ball = adjustBall(baseBall, ballScaleAt(state.draw, band.center));
    $('ballVal').textContent = ball;
    $('clayVal').textContent = clayOf(ball);
    const scale = ballScaleAt(state.draw, band.center);
    $('ballNote').innerHTML =
      '档位基准 <b>' + baseBall + '</b>（' + band.name + '典型 ' + fmt(band.center) + 'cm）' +
      (Math.abs(scale - 1) < 0.005
        ? '，与你的拉距一致'
        : '，按你的 <b>' + fmt(state.draw) + 'cm</b> ' +
          (scale > 1 ? '上调' : '下调') + ' ' + fmt(Math.abs(1 - scale) * 100) + '%');
    $('ratioVal').textContent = ratio ? ratio.toFixed(1) : '--';
    $('cutNote').innerHTML =
      state.taper + ' · ' + fmt(state.draw) + ' ÷ <b>' + (ratio ? ratio.toFixed(1) : '--') +
      '</b> + ' + CONFIG.allowance + 'cm　（典型 ' + fmt(centerCut(state.taper, state.thick, band), true) + 'cm）';
    $('tiedNote').innerHTML =
      '裁切 − 绑筋预留 <b>' + CONFIG.tieLoss + '</b>cm<br>' +
      fmt(tied) + ' × ' + (ratio ? ratio.toFixed(1) : '--') + ' ≈ ' + fmt(state.draw) + 'cm';
    $('ratioNote').textContent = state.ratioOverride > 0 ? '实测值（已覆盖）' : '参考值';

    $('heroNote').textContent =
      '拉距 = 撑头（弓眼）到皮兜；手到手（卷尺量两手指尖）约 +' + (Number(CONFIG.handOffset) || 13) + 'cm。' +
      '当前落在 ' + band.name + ' 区间' +
      (band.max >= MAX_DRAW ? '（≥ ' + fmt(band.min) + 'cm）' : '（' + fmt(band.min) + '–' + fmt(band.max) + 'cm）') + '。';

    renderThickGrid();
    renderSpecTable(band);
    paintPresets();
    updateReverse(ratio);

    paintTaperActive();
    renderTaperFoot();
    renderSpecNote();

    const refRatio = ratioIn(state.taper, state.thick);
    $('ratioHint').innerHTML = state.ratioOverride > 0
      ? '参考值 <b>' + refRatio.toFixed(1) + '</b> 已被覆盖，当前用 <b>' + state.ratioOverride.toFixed(1) + '</b>'
      : state.taper + ' 参考值 <b>' + refRatio.toFixed(1) + '</b>';

    $('apiHint').textContent = API_OK
      ? 'API 已连接 · /api/calc?draw=' + fmt(state.draw) + '&taper=' + state.taper
      : '离线模式 · 使用内置数据';

    paintVersion();
    paintPrintSheet(band, ratio, cut, tied, ball, baseBall);
  }

  /* 打印配置单：只写「当前选中的配置 + 结果」，屏幕上不可见，打印时独占一页 */
  function paintPrintSheet(band, ratio, cut, tied, ball, baseBall) {
    const sheet = $('printSheet');
    if (!sheet) return;

    const t = taperDef(state.taper);
    const rangeTxt = band.max >= MAX_DRAW
      ? '≥ ' + fmt(band.min) + 'cm'
      : fmt(band.min) + '–' + fmt(band.max) + 'cm';

    $('psSub').textContent = band.name + ' ' + fmt(state.draw) + 'cm · ' +
      state.taper + ' 锥度 · ' + state.thick.toFixed(2) + 'mm';
    $('psDate').textContent = (function () {
      const d = new Date();
      const p = (n) => String(n).padStart(2, '0');
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
        ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    })();

    const ver = $('verTag') ? $('verTag').textContent : '';
    $('psVer').textContent = ver || 'v—';

    $('psCut').textContent = fmt(cut, true);
    $('psTied').textContent = fmt(tied, true);
    $('psBall').textContent = ball;
    $('psClay').textContent = clayOf(ball);
    $('psCutNote').textContent = Math.abs(state.draw - band.center) < 0.05
      ? '与' + band.name + '典型值 ' + fmt(band.center) + 'cm 一致'
      : '按你的实测拉距 ' + fmt(state.draw) + 'cm 计算（该档典型 ' +
        fmt(band.center) + 'cm → ' + fmt(centerCut(state.taper, state.thick, band), true) + 'cm）';

    $('psDraw').textContent = fmt(state.draw) + ' cm';
    $('psBand').textContent = band.name + '（' + rangeTxt + '）';
    $('psTaper').textContent = state.taper + '（' + t.wide + ' → ' + t.narrow + 'mm）';
    $('psThick').textContent = state.thick.toFixed(2) + ' mm';
    $('psRatio').textContent = (ratio ? ratio.toFixed(1) : '--') + ' 倍';
    $('psTie').textContent = CONFIG.tieLoss + ' cm';
    $('psAnchor').textContent = band.anchor || '—';
    $('psRatioSrc').textContent = state.ratioOverride > 0
      ? '实测值（覆盖参考 ' + ratioIn(state.taper, state.thick).toFixed(1) + '）'
      : '参考值';

    $('psFormula').innerHTML = '裁剪长度 = 拉距 ÷ 拉伸比 + 预留　→　' +
      fmt(state.draw) + ' ÷ ' + (ratio ? ratio.toFixed(1) : '--') + ' + ' + CONFIG.allowance +
      ' = <b>' + fmt(cut, true) + ' cm</b>';

    $('psFoot').textContent =
      '拉距口径为撑头（弓眼）到皮兜；若用手到手（卷尺量两指尖）约 +' +
      (Number(CONFIG.handOffset) || 13) + 'cm，两套数值勿混用。' +
      '皮筋出现裂纹、发白、变软立即更换；空放、对人对物试射都极危险。';
  }

  // 页脚版本号：优先用接口下发的构建版本，离线时用兜底数据里的版本
  function paintVersion() {
    const tag = $('verTag');
    if (!tag) return;
    let v = CONFIG && CONFIG.version ? String(CONFIG.version) : '';
    if (!v) v = FALLBACK && FALLBACK.version ? String(FALLBACK.version) : '';
    if (!v) { tag.textContent = 'v—'; return; }
    tag.textContent = v.charAt(0) === 'v' ? v : 'v' + v;
    tag.title = '当前运行版本 ' + tag.textContent;
  }

  function updateReverse(ratio) {
    const len = Number($('revInput').value);
    if (!isFinite(len) || len <= CONFIG.allowance || !ratio) {
      $('revOut').textContent = '可用拉距 --';
      return;
    }
    const draw = round1((len - CONFIG.allowance) * ratio);
    const band = bandOf(draw);
    $('revOut').innerHTML =
      '可用拉距 <b>' + fmt(draw, true) + ' cm</b>（' + band.name + '）' +
      '<br><span class="muted">手到手约 ' + fmt(draw + (Number(CONFIG.handOffset) || 13), true) + ' cm</span>';
  }

  /* ---------------- 渲染：锥度 ---------------- */
  function renderTapers() {
    $('taperList').innerHTML = (CONFIG.tapers || [])
      .map(function (t) {
        const live = t.calculated;
        return (
          '<li' + (live ? ' class="tp-live tp-other" data-taper="' + t.code + '"' : ' class="tp-plain"') + '>' +
          '<code>' + t.code + '</code>' +
          '<span>' + t.wide + ' → ' + t.narrow + ' mm　' + t.note +
          (live ? '' : '<i class="tp-tag">速查</i>') + '</span></li>'
        );
      })
      .join('');
    paintTaperActive();
  }

  function taperShape(t) {
    const cy = 13, H = 22, maxW = 25;
    const wl = Math.max(4, (t.wide / maxW) * H);
    const wr = Math.max(3, (t.narrow / maxW) * H);
    return (
      '<svg class="tp-svg" viewBox="0 0 46 26" aria-hidden="true">' +
      '<polygon points="2,' + (cy - wl / 2).toFixed(1) + ' 44,' + (cy - wr / 2).toFixed(1) +
      ' 44,' + (cy + wr / 2).toFixed(1) + ' 2,' + (cy + wl / 2).toFixed(1) + '"/>' +
      '</svg>'
    );
  }

  function renderTaperSwitch() {
    $('taperSwitch').innerHTML = taperCodes()
      .map(function (code) {
        const t = taperDef(code);
        return (
          '<button type="button" class="taper-item" data-taper="' + t.code + '" aria-pressed="false">' +
          taperShape(t) +
          '<span class="tp-body">' +
          '<span class="tp-code">' + t.code + '</span>' +
          '<span class="tp-geo">' + t.wide + ' → ' + t.narrow + ' mm' +
          '<span class="tp-ratio">拉伸比 ' + t.ratioMin.toFixed(1) + '–' + t.ratioMax.toFixed(1) + '</span></span>' +
          '<span class="tp-note">' + t.note + '</span>' +
          '</span></button>'
        );
      })
      .join('');
    paintTaperActive();
  }

  function paintTaperActive() {
    document.querySelectorAll('#taperSwitch .taper-item').forEach(function (b) {
      const on = b.dataset.taper === state.taper;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('#taperList li[data-taper]').forEach(function (li) {
      li.classList.toggle('tp-on', li.dataset.taper === state.taper);
    });
  }

  function renderTaperFoot() {
    const t = taperDef(state.taper);
    const bands = CONFIG.bands || [];
    const cuts = bands.map((b) => fmt(centerCut(state.taper, state.thick, b), true)).join(' / ');
    const centers = bands.map((b) => fmt(b.center)).join(' / ');

    let html =
      '当前按 <b>' + t.code + '</b>（' + t.wide + ' → ' + t.narrow + ' mm）计算：' +
      '建议拉伸比 <b>' + t.ratioMin.toFixed(1) + '–' + t.ratioMax.toFixed(1) + '</b> 倍。' +
      '典型拉距 ' + centers + 'cm，' + state.thick.toFixed(2) + 'mm 对应推荐裁切 <b>' + cuts + 'cm</b>。';

    // 同一拉距下各锥度的裁切差异，一行横排对比
    const ao = CONFIG.allowance || 2;
    const list = taperCodes().map(function (code) {
      const r = ratioIn(code, state.thick);
      if (!r) return '';
      const txt = code + ' <b>' + fmt(cutLength(state.draw, r), true) + 'cm</b>';
      return code === state.taper ? txt + '<i class="tp-now">当前</i>' : txt;
    }).filter(Boolean);
    if (list.length > 1) {
      html +=
        '<br>同厚度 <b>' + state.thick.toFixed(2) + 'mm</b>、同拉距 <b>' + fmt(state.draw) + 'cm</b> 时的裁切：' +
        list.join('　·　') + '（已含 ' + ao + 'cm 绑筋预留）';
    }

    // 厚度压到 5 倍下限时，宽锥度已无下探空间，裁切会与 2012 收敛——这里必须说清，否则看起来像没算
    const floor = CONFIG.ratioFloor || 5;
    const curRatio = ratioIn(state.taper, state.thick);
    if (curRatio && curRatio <= floor + 1e-9) {
      html +=
        '<br><span class="tp-floor">' + state.thick.toFixed(2) + 'mm 已贴 <b>' + floor.toFixed(1) + '</b> 倍下限' +
        (state.taper === '2012' ? '' : '，宽锥度没有继续下探的空间，裁切与 2012 会收敛到同一值') +
        '：这时该换薄一档皮筋，继续加长只会让皮筋在静止段就松掉。</span>';
    }

    $('taperFoot').innerHTML = html;

    $('safetyNote').textContent =
      '皮筋出现裂纹、发白、变软立即更换；空放、对人对物试射都极危险。' +
      '当前锥度建议拉伸比 ' + t.ratioMin.toFixed(1) + '–' + t.ratioMax.toFixed(1) + ' 倍：' +
      '低于下界拉不到位、手感发软，超过 ' + (t.ratioMax + 0.5).toFixed(1) + ' 倍寿命骤降。';
  }

  function renderSpecNote() {
    const band = bandOf(state.draw);
    const ratio = ratioFor(state.thick);
    const rTxt = ratio ? ratio.toFixed(1) : '--';
    const myTied = tiedLength(cutLength(state.draw, ratio));
    const recCut = centerCut(state.taper, state.thick, band);
    const recTied = tiedLength(recCut);
    $('specNote').innerHTML =
      '<b>推荐裁切</b> = 该档位典型拉距 ' + fmt(band.center) + 'cm ÷ 当前厚度拉伸比 + ' + CONFIG.allowance + 'cm，是<b>成人通用基准</b>（不随你的拉距变）；' +
      '<b>按你的拉距算</b> = 你的 ' + fmt(state.draw) + 'cm ÷ 拉伸比 + ' + CONFIG.allowance + 'cm，这才是你的精确值。' +
      '<b>差异</b> = 按你的拉距算 − 推荐裁切，比的是成人典型 ' + fmt(band.center) + 'cm，不是你自己的档位值；超过 ±1.5cm 标红：裁短了拉力偏硬、拉不到位，裁长了手感偏软。' +
      '<br><b>绑好</b> = 裁切 − ' + CONFIG.tieLoss + 'cm（两端各 1cm 被绑筋缠住、不参与拉伸），所以 <b>绑好 × 拉伸比 ≈ 拉距</b>，两列可以互验：' +
      '推荐 ' + fmt(recTied) + ' × ' + rTxt + ' ≈ ' + fmt(round1(recTied * ratio)) + 'cm，' +
      '你的 ' + fmt(myTied) + ' × ' + rTxt + ' ≈ ' + fmt(round1(myTied * ratio)) + 'cm。' +
      '<br><b>钢珠 / 泥丸</b>按你的 ' + fmt(state.draw) + 'cm 修正（基准是档位典型 ' + fmt(band.center) + 'cm）：同一副皮筋拉得短，储能少，就配小一号珠；' +
      '<b>泥丸</b>再按钢珠 <b>+' + CLAY_OFFSET() + 'mm</b> 换算（市售常见 8–12mm，超出时按钢珠配置考虑）。';
  }

  function setTaper(code) {
    if (!code || !ratioRows(code).length || code === state.taper) return;
    state.taper = code;
    try { localStorage.setItem('slingshot-taper', code); } catch (e) { /* ignore */ }
    update();
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    $('drawRange').addEventListener('input', function (e) {
      state.draw = clampDraw(Number(e.target.value));
      update();
    });

    const input = $('drawInput');
    input.addEventListener('input', function () {
      const v = Number(input.value);
      if (isFinite(v)) {
        state.draw = clampDraw(v);
        update();
      }
    });
    input.addEventListener('blur', function () {
      input.value = fmt(state.draw);
    });

    document.querySelectorAll('.stepper button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.draw = clampDraw(state.draw + Number(btn.dataset.step));
        update();
      });
    });

    // 个人四档：点击直接切换拉距
    $('presets').addEventListener('click', function (e) {
      const b = e.target.closest('.preset');
      if (!b) return;
      state.draw = clampDraw(Number(b.dataset.draw));
      update();
    });

    // 个人拉距输入
    [['pShort', 'short'], ['pMid', 'mid'], ['pLong', 'long'], ['pFull', 'full']].forEach(function (pair) {
      $(pair[0]).addEventListener('input', function () {
        const v = Number(this.value);
        if (!isFinite(v) || v < 40 || v > 180) return;
        const next = Object.assign({}, state.personal);
        next[pair[1]] = round1(v);
        setPersonal(next, true);
      });
    });
    $('pEstimate').addEventListener('click', estimateFromHeight);
    $('pHeight').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') estimateFromHeight();
    });
    $('pReset').addEventListener('click', function () {
      $('pHeight').value = '';
      state.height = null;
      setPersonal(CONFIG.personal || { short: 77, mid: 89, long: 112, full: 139 }, true);
      renderPersonalFoot();
    });

    $('thickGrid').addEventListener('click', function (e) {
      const item = e.target.closest('.thick-item');
      if (!item) return;
      state.thick = Number(item.dataset.thick);
      update();
    });

    $('taperSwitch').addEventListener('click', function (e) {
      const item = e.target.closest('.taper-item');
      if (item) setTaper(item.dataset.taper);
    });
    $('taperList').addEventListener('click', function (e) {
      const li = e.target.closest('li[data-taper]');
      if (li) setTaper(li.dataset.taper);
    });

    $('revInput').addEventListener('input', function () {
      updateReverse(ratioFor(state.thick));
    });

    $('ratioInput').addEventListener('input', function (e) {
      const v = Number(e.target.value);
      state.ratioOverride = isFinite(v) && v >= 1 && v <= 12 ? v : 0;
      update();
    });

    $('printBtn').addEventListener('click', function () { window.print(); });
    $('themeBtn').addEventListener('click', toggleTheme);
  }

  /* ---------------- 主题 ---------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('themeBtn').textContent = theme === 'dark' ? '浅色' : '深色';
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('slingshot-theme', next); } catch (e) { /* ignore */ }
  }

  function initTheme() {
    try {
      const q = new URLSearchParams(location.search).get('theme');
      if (q === 'dark' || q === 'light') {
        applyTheme(q);
        return;
      }
    } catch (e) { /* ignore */ }

    let saved = null;
    try { saved = localStorage.getItem('slingshot-theme'); } catch (e) { /* ignore */ }
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
      return;
    }
    // 赛博朋克以深色为原生形态：无历史选择时直接进深色，浅色留给手动切换
    applyTheme('dark');
  }

  /* ---------------- 启动 ---------------- */
  function initTaper() {
    let code = null;
    try { code = new URLSearchParams(location.search).get('taper'); } catch (e) { /* ignore */ }
    if (!code) {
      try { code = localStorage.getItem('slingshot-taper'); } catch (e) { /* ignore */ }
    }
    if (code && ratioRows(code).length) state.taper = code;
    else state.taper = CONFIG.defaultTaper || '2012';
  }

  // 允许 ?draw=89&thick=0.6 直接指定，便于分享与核对
  function applyQuery() {
    let q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    const d = Number(q.get('draw'));
    if (isFinite(d) && d > 0) state.draw = clampDraw(d);
    const t = Number(q.get('thick'));
    if (isFinite(t) && t > 0 && ratioIn(state.taper, t) > 0) state.thick = t;
    // ?height=178 直接按身高估算四档，便于分享配置
    const h = Number(q.get('height'));
    if (isFinite(h) && h >= 120 && h <= 220) state.height = h;
  }

  async function boot() {
    initTheme();
    bind();

    // 先用内置数据渲染一次，避免接口未返回时出现空白表格
    initTaper();
    applyQuery();
    renderBandRuler();
    renderTaperSwitch();
    renderTapers();
    loadPersonal();
    update();

    try {
      const res = await fetch('/api/config', { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const cfg = await res.json();
        if (cfg && cfg.ratioTables && cfg.specTables) {
          CONFIG = cfg;
          API_OK = true;
          renderBandRuler();
          renderTaperSwitch();
          renderTapers();
          loadPersonal();
          update();
        }
      }
    } catch (e) {
      // 离线打开（file://）时使用内置数据
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
