/* ============================================================
   个人分析页 · 内置采集报告（打开页面即展示，无需导入 JSON）
   ------------------------------------------------------------
   数据来源：csgo_data 采集器导出的 match.json
     场次 2026-11-24T13-37-02-750Z-32becf0c
     de_dust2 · 智坚强 · 16 回合 · 13:3
   其中 ai.cards 由本地模型（Qwen3-1.7B）生成，用于底部「复盘笔记」四张卡片。
   如需替换：用采集器重新导出 match.json，覆盖下面对象即可；
   页面里点「导入 JSON」仍可临时加载其他报告，不会改动本文件。
   ============================================================ */

var DEFAULT_SOLO_REPORT = {
  "schemaVersion": 3,
  "mode": "solo",
  "source": "gsi",
  "meta": {
    "map": "de_dust2",
    "mode": "competitive",
    "startedAt": "2026-11-24T13:37:01.000Z",
    "endedAt": "2026-11-24T13:58:26.000Z",
    "steamid": "76561199672676909",
    "halfLength": 12,
    "playerName": "智坚强",
    "finishReason": "gameover",
    "status": "complete",
    "roundCount": 16,
    "engine": "v2",
    "metricsVersion": "2.2"
  },
  "score": {
    "my": 13,
    "enemy": 3
  },
  "sampleSizes": {
    "equipment": 16,
    "survival": 16,
    "headshots": 16,
    "weapons": 16
  },
  "groupA": {
    "score": {
      "my": 13,
      "enemy": 3
    },
    "rhythm": {
      "maxWin": 11,
      "maxLose": 2
    },
    "tight": {
      "tight": 66.7,
      "loose": 100,
      "tightN": 9,
      "looseN": 7,
      "unknownN": 0
    },
    "halves": {
      "first": {
        "my": 9,
        "enemy": 3,
        "n": 12,
        "kpr": 3.67,
        "kdRatio": 14.67,
        "winRate": 75,
        "survival": 75,
        "avgEquip": 5295.83
      },
      "second": {
        "my": 4,
        "enemy": 0,
        "n": 4,
        "kpr": 3.5,
        "kdRatio": 7,
        "winRate": 100,
        "survival": 50,
        "avgEquip": 3050
      },
      "overtime": {
        "my": 0,
        "enemy": 0,
        "n": 0,
        "kpr": null,
        "kdRatio": null,
        "winRate": null,
        "survival": null,
        "avgEquip": null
      }
    }
  },
  "groupB": {
    "kda": {
      "k": 58,
      "d": 5,
      "a": 3
    },
    "kdRatio": 11.6,
    "kpr": 3.63,
    "hs": 53.4,
    "multi": {
      "2k": 1,
      "3k": 5,
      "4k": 4,
      "5k": 5
    },
    "apr": 0.19
  },
  "groupC": {
    "avgEquip": 4734.38,
    "equipYield": 0.77,
    "economy": [
      {
        "label": "全买",
        "n": 13,
        "winRate": 84.6,
        "kpr": 3.85
      },
      {
        "label": "半买",
        "n": 0,
        "winRate": null,
        "kpr": null
      },
      {
        "label": "强起",
        "n": 0,
        "winRate": null,
        "kpr": null
      },
      {
        "label": "经济局",
        "n": 3,
        "winRate": 66.7,
        "kpr": 2.67
      }
    ],
    "survival": 68.8
  },
  "groupD": {
    "weapons": [
      {
        "type": "Pistol",
        "n": 2,
        "kpr": 2.5,
        "kdRatio": 2.5,
        "winRate": 50
      },
      {
        "type": "Rifle",
        "n": 7,
        "kpr": 3.14,
        "kdRatio": 7.33,
        "winRate": 71.4
      },
      {
        "type": "SniperRifle",
        "n": 7,
        "kpr": 4.43,
        "kdRatio": 31,
        "winRate": 100
      }
    ],
    "utility": {
      "avg": 1.56,
      "richWin": 85.7,
      "poorWin": 77.8,
      "knownN": 16,
      "unknownN": 0,
      "richN": 7,
      "poorN": 9
    },
    "consistency": {
      "stability": 0.73,
      "cv": 0.36,
      "zeroRate": 0
    }
  },
  "groupE": {
    "kast": 100,
    "impact": 1.878,
    "radar": [
      98.8,
      98.3,
      77.5,
      17.7
    ],
    "radarLabels": [
      "输出",
      "生存",
      "协同",
      "经济"
    ]
  },
  "groupF": {
    "pir": {
      "name": "PIR",
      "version": "1.0",
      "scale": "0-2",
      "official": false,
      "rating": 1.82,
      "sampleSize": 16,
      "knownRounds": 16,
      "knownWeight": 1,
      "provisional": false,
      "components": [
        {
          "key": "kills",
          "label": "每回合击杀",
          "value": 3.625,
          "reference": 0.65,
          "ratio": 2,
          "weight": 0.4,
          "weighted": 0.8,
          "known": true,
          "knownN": 16
        },
        {
          "key": "assists",
          "label": "每回合助攻",
          "value": 0.1875,
          "reference": 0.15,
          "ratio": 1.25,
          "weight": 0.15,
          "weighted": 0.1875,
          "known": true,
          "knownN": 16
        },
        {
          "key": "survival",
          "label": "存活率",
          "value": 0.6875,
          "reference": 0.4,
          "ratio": 1.7188,
          "weight": 0.25,
          "weighted": 0.4297,
          "known": true,
          "knownN": 16
        },
        {
          "key": "multi",
          "label": "多杀回合占比",
          "value": 0.9375,
          "reference": 0.12,
          "ratio": 2,
          "weight": 0.2,
          "weighted": 0.4,
          "known": true,
          "knownN": 16
        }
      ],
      "missing": [],
      "note": "自定义个人影响力评分，非官方 HLTV/Valve Rating；参考基线未经职业样本校准。"
    },
    "grade": {
      "name": "PIR Grade",
      "version": "1.0",
      "label": "自定义等级",
      "official": false,
      "scale": "S/A/B/C/D",
      "rating": 1.82,
      "letter": "S",
      "provisional": false,
      "thresholds": [
        {
          "letter": "S",
          "min": 1.5
        },
        {
          "letter": "A",
          "min": 1.15
        },
        {
          "letter": "B",
          "min": 0.9
        },
        {
          "letter": "C",
          "min": 0.65
        },
        {
          "letter": "D",
          "min": 0
        }
      ],
      "note": "基于 PIR 的自定义等级，非官方 S/A/B 评级；阈值按 0–2 刻度与 1.00 基线声明，未经大盘校准。"
    }
  },
  "unavailable": [
    "伤害",
    "首杀",
    "Trade",
    "残局"
  ],
  "warnings": [
    "存活按回合尾段口径：包含下一买枪期前的死亡，不使用复活后的血量",
    "hs 为近似值：使用同回合 round_killhs / round_kills 配对观测，非差分击杀。",
    "kast 为近似值：无 Trade 判定，以回合胜利 W 替代 Trade，可能偏高。",
    "impact 为自定义影响力评分，非官方 HLTV/Valve Rating。",
    "radar 为自定义参考尺度，未经校准。",
    "groupF.pir 为自定义 PIR 评分，非官方 HLTV/Valve Rating；参考基线未经职业样本校准。",
    "groupF.grade 为基于 PIR 的自定义等级，非官方 S/A/B 评级。",
    "道具富配/低配胜率仅表示相关性，不代表因果关系；nades 为首次 live 库存观测，非投掷或效果统计。",
    "经济分档·经济局样本仅 3 回合（<5），仅供参考。",
    "武器分档·Pistol样本仅 2 回合（<5），仅供参考。",
    "下半场样本仅 4 回合（<5），仅供参考。"
  ],
  "rounds": [
    {
      "n": 0,
      "side": "CT",
      "scoreBefore": {
        "ct": 0,
        "t": 0
      },
      "money": 100,
      "equip": 700,
      "economySource": "first-live",
      "weapon": "Pistol",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 8,
        "liveFrames": 90,
        "selfOverFrames": 2
      },
      "kills": 3,
      "hs": 1,
      "hsDenominator": 3,
      "deaths": 1,
      "assists": 1,
      "survived": false,
      "won": false,
      "winReason": "t_win_bomb",
      "notes": [],
      "myScoreBefore": 0,
      "enemyScoreBefore": 0
    },
    {
      "n": 1,
      "side": "CT",
      "scoreBefore": {
        "ct": 0,
        "t": 1
      },
      "money": 3100,
      "equip": 200,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 2,
        "liveFrames": 40,
        "selfOverFrames": 10
      },
      "kills": 3,
      "hs": 1,
      "hsDenominator": 3,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 0,
      "enemyScoreBefore": 1
    },
    {
      "n": 2,
      "side": "CT",
      "scoreBefore": {
        "ct": 1,
        "t": 1
      },
      "money": 3600,
      "equip": 4100,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 4,
        "liveFrames": 24,
        "selfOverFrames": 10
      },
      "kills": 3,
      "hs": 2,
      "hsDenominator": 3,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 1,
      "enemyScoreBefore": 1
    },
    {
      "n": 3,
      "side": "CT",
      "scoreBefore": {
        "ct": 2,
        "t": 1
      },
      "money": 7600,
      "equip": 4500,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 4,
        "liveFrames": 76,
        "selfOverFrames": 0
      },
      "kills": 4,
      "hs": 1,
      "hsDenominator": 4,
      "deaths": 1,
      "assists": 0,
      "survived": false,
      "won": false,
      "winReason": "t_win_bomb",
      "notes": [],
      "myScoreBefore": 2,
      "enemyScoreBefore": 1
    },
    {
      "n": 4,
      "side": "CT",
      "scoreBefore": {
        "ct": 2,
        "t": 2
      },
      "money": 5300,
      "equip": 5350,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 1,
        "smoke": 1,
        "molotov": 0,
        "he": 1,
        "decoy": 1,
        "total": 4
      },
      "observations": {
        "freezeFrames": 14,
        "liveFrames": 48,
        "selfOverFrames": 0
      },
      "kills": 0,
      "hs": 0,
      "hsDenominator": 0,
      "deaths": 1,
      "assists": 1,
      "survived": false,
      "won": false,
      "winReason": "t_win_elimination",
      "notes": [],
      "myScoreBefore": 2,
      "enemyScoreBefore": 2
    },
    {
      "n": 5,
      "side": "CT",
      "scoreBefore": {
        "ct": 2,
        "t": 3
      },
      "money": 100,
      "equip": 7400,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 1,
        "smoke": 1,
        "molotov": 1,
        "he": 0,
        "decoy": 1,
        "total": 4
      },
      "observations": {
        "freezeFrames": 24,
        "liveFrames": 50,
        "selfOverFrames": 6
      },
      "kills": 5,
      "hs": 2,
      "hsDenominator": 5,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 2,
      "enemyScoreBefore": 3
    },
    {
      "n": 6,
      "side": "CT",
      "scoreBefore": {
        "ct": 3,
        "t": 3
      },
      "money": 2400,
      "equip": 7400,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 1,
        "smoke": 1,
        "molotov": 1,
        "he": 0,
        "decoy": 1,
        "total": 4
      },
      "observations": {
        "freezeFrames": 18,
        "liveFrames": 48,
        "selfOverFrames": 8
      },
      "kills": 4,
      "hs": 1,
      "hsDenominator": 4,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 3,
      "enemyScoreBefore": 3
    },
    {
      "n": 7,
      "side": "CT",
      "scoreBefore": {
        "ct": 4,
        "t": 3
      },
      "money": 5450,
      "equip": 7400,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 1,
        "smoke": 1,
        "molotov": 1,
        "he": 0,
        "decoy": 1,
        "total": 4
      },
      "observations": {
        "freezeFrames": 8,
        "liveFrames": 36,
        "selfOverFrames": 6
      },
      "kills": 5,
      "hs": 1,
      "hsDenominator": 5,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 4,
      "enemyScoreBefore": 3
    },
    {
      "n": 8,
      "side": "CT",
      "scoreBefore": {
        "ct": 5,
        "t": 3
      },
      "money": 9450,
      "equip": 7350,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 1,
        "smoke": 1,
        "molotov": 1,
        "he": 0,
        "decoy": 0,
        "total": 3
      },
      "observations": {
        "freezeFrames": 2,
        "liveFrames": 90,
        "selfOverFrames": 4
      },
      "kills": 3,
      "hs": 0,
      "hsDenominator": 3,
      "deaths": 0,
      "assists": 1,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 5,
      "enemyScoreBefore": 3
    },
    {
      "n": 9,
      "side": "CT",
      "scoreBefore": {
        "ct": 6,
        "t": 3
      },
      "money": 13100,
      "equip": 4400,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 0,
        "smoke": 1,
        "molotov": 1,
        "he": 0,
        "decoy": 0,
        "total": 2
      },
      "observations": {
        "freezeFrames": 4,
        "liveFrames": 110,
        "selfOverFrames": 10
      },
      "kills": 4,
      "hs": 2,
      "hsDenominator": 4,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 6,
      "enemyScoreBefore": 3
    },
    {
      "n": 10,
      "side": "CT",
      "scoreBefore": {
        "ct": 7,
        "t": 3
      },
      "money": 6250,
      "equip": 7900,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 1,
        "smoke": 1,
        "molotov": 1,
        "he": 0,
        "decoy": 1,
        "total": 4
      },
      "observations": {
        "freezeFrames": 20,
        "liveFrames": 60,
        "selfOverFrames": 8
      },
      "kills": 5,
      "hs": 5,
      "hsDenominator": 5,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 7,
      "enemyScoreBefore": 3
    },
    {
      "n": 11,
      "side": "CT",
      "scoreBefore": {
        "ct": 8,
        "t": 3
      },
      "money": 10600,
      "equip": 6850,
      "economySource": "first-live",
      "weapon": "SniperRifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 8,
        "liveFrames": 42,
        "selfOverFrames": 10
      },
      "kills": 5,
      "hs": 2,
      "hsDenominator": 5,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "ct_win_elimination",
      "notes": [],
      "myScoreBefore": 8,
      "enemyScoreBefore": 3
    },
    {
      "n": 12,
      "side": "T",
      "scoreBefore": {
        "ct": 3,
        "t": 9
      },
      "money": 100,
      "equip": 700,
      "economySource": "first-live",
      "weapon": "Pistol",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 8,
        "liveFrames": 66,
        "selfOverFrames": 2
      },
      "kills": 2,
      "hs": 2,
      "hsDenominator": 2,
      "deaths": 1,
      "assists": 0,
      "survived": false,
      "won": true,
      "winReason": "t_win_elimination",
      "notes": [],
      "myScoreBefore": 9,
      "enemyScoreBefore": 3
    },
    {
      "n": 13,
      "side": "T",
      "scoreBefore": {
        "ct": 3,
        "t": 10
      },
      "money": 250,
      "equip": 3900,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 8,
        "liveFrames": 28,
        "selfOverFrames": 8
      },
      "kills": 4,
      "hs": 3,
      "hsDenominator": 4,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "t_win_elimination",
      "notes": [],
      "myScoreBefore": 10,
      "enemyScoreBefore": 3
    },
    {
      "n": 14,
      "side": "T",
      "scoreBefore": {
        "ct": 3,
        "t": 11
      },
      "money": 4700,
      "equip": 3900,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 2,
        "liveFrames": 66,
        "selfOverFrames": 14
      },
      "kills": 5,
      "hs": 5,
      "hsDenominator": 5,
      "deaths": 0,
      "assists": 0,
      "survived": true,
      "won": true,
      "winReason": "t_win_elimination",
      "notes": [],
      "myScoreBefore": 11,
      "enemyScoreBefore": 3
    },
    {
      "n": 15,
      "side": "T",
      "scoreBefore": {
        "ct": 3,
        "t": 12
      },
      "money": 9150,
      "equip": 3700,
      "economySource": "first-live",
      "weapon": "Rifle",
      "nades": {
        "flash": 0,
        "smoke": 0,
        "molotov": 0,
        "he": 0,
        "decoy": 0,
        "total": 0
      },
      "observations": {
        "freezeFrames": 8,
        "liveFrames": 34,
        "selfOverFrames": 0
      },
      "kills": 3,
      "hs": 3,
      "hsDenominator": 3,
      "deaths": 1,
      "assists": 0,
      "survived": false,
      "won": true,
      "winReason": "t_win_elimination",
      "notes": [],
      "myScoreBefore": 12,
      "enemyScoreBefore": 3
    }
  ],
  "coverage": {
    "frames": 1214,
    "selfFrames": 1148,
    "droppedPlayerFrames": 66,
    "staleFrames": 0,
    "rawRoundCount": 16,
    "validRoundCount": 16,
    "historyRoundCount": 16,
    "excludedRoundNumbers": [],
    "observedKda": {
      "kills": 58,
      "deaths": 5,
      "assists": 3
    },
    "cumulativeMinusObserved": {
      "kills": 0,
      "deaths": 0,
      "assists": 0
    },
    "durationSeconds": 1285,
    "sampling": {
      "lastTimestamp": 1795528706,
      "intervalCount": 1213,
      "totalGapSeconds": 1285,
      "maxGapSeconds": 27,
      "gapsOver10Seconds": 20,
      "phaseFrames": {
        "freezetime": 144,
        "live": 952,
        "over": 118,
        "other": 0
      },
      "selfLiveFrames": 908
    }
  },
  "ai": {
    "status": "ok",
    "engine": "node-llama-cpp",
    "model": "Qwen3-1.7B-Q4_K_M",
    "promptVersion": 1,
    "digestVersion": 2,
    "generatedAt": "2026-11-24T13:58:50.637Z",
    "latencyMs": 15167,
    "cards": {
      "highlights": {
        "title": "本场亮点",
        "text": "下半场当 T 4 胜 0 负，每回合 3.5 杀、KD 7，存活率 50%，平均装备 $3,050；全场 15 个回合打出多杀（5 次 5 杀、4 次 4 杀）"
      },
      "mistakes": {
        "title": "关键失误",
        "text": "第 4–5 回合连续 2 个装备 $4,500、$5,350 的回合全败（此前比分 2-1），这几回合只有 4 个击杀"
      },
      "weaknesses": {
        "title": "能力短板",
        "text": "手枪 2 个回合胜率 50%，是各武器里最低的一档"
      },
      "advice": {
        "title": "提升建议",
        "text": "领先后降低前压频率，满配回合先拿默认控图再找机会"
      }
    }
  }
};
