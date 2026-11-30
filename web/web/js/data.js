let MATCH = {
  event: '高校电竞联赛 · 八强赛',
  stage: 'BO1',
  map: 'Mirage',
  duration: '48:12',
  halfRounds: 15,
  mvp: 'frost'
};

let TEAMS = {
  A: { en: 'Neon Wolves', cn: '霓虹狼', tag: 'NW', color: '#3B82F6', soft: '#93C5FD', side: 'CT / T', score: 16 },
  B: { en: 'Crimson Vipers', cn: '赤蝰', tag: 'CV', color: '#FF3B4E', soft: '#FF8A96', side: 'T / CT', score: 13 }
};

/* 团队汇总数据（可由 10 位选手自动计算，也可由 JSON 覆盖） */
let TEAM_STATS = {
  A: { rating: 1.12, adr: 76.7, kd: 1.17, hs: 42.9, fk: 27, clutch: 9, utilEff: 84.0, damage: 11116, spend: 19560, equip: 4248 },
  B: { rating: 0.98, adr: 72.0, kd: 0.86, hs: 43.4, fk: 21, clutch: 4, utilEff: 78.8, damage: 10446, spend: 19110, equip: 4058 }
};

/* 回合类型、道具合计、队伍评语（均可由 JSON 覆盖） */
let TEAM_ECONOMY = {
  A: [
    { name: '长枪局', rounds: 15, wins: 10, losses: 5 },
    { name: '强起局', rounds: 8, wins: 4, losses: 4 },
    { name: '经济局', rounds: 6, wins: 2, losses: 4 }
  ],
  B: [
    { name: '长枪局', rounds: 15, wins: 8, losses: 7 },
    { name: '强起局', rounds: 8, wins: 3, losses: 5 },
    { name: '经济局', rounds: 6, wins: 2, losses: 4 }
  ]
};

let TEAM_UTILITY = {
  A: [159, 121, 62, 65],
  B: [142, 110, 54, 58]
};

let TEAM_SUMMARIES = {
  A: [
    '长枪局 15 回合拿下 10 分，66.7% 的胜率是整场比赛的分水岭。',
    'Frost（1.42）与 Kaze（1.22）构成双核，Mute 的 4 次残局收割补齐下限。',
    '隐忧：强起局与经济局合计 14 回合只拿 6 分，13 个失分回合中 8 个来自非长枪局。'
  ],
  B: [
    'Vortex（1.24）与 Ash（1.06）合计 15 次首杀，占全队首杀的 71%。',
    '长枪局 15 回合拿 8 分并不算崩，但 5v4 优势回合仅转化 52%。',
    '隐忧：强起局 37.5%、经济局 33.3%，关键局道具衔接断档，残局仅 4 次成功。'
  ]
};

/* 29 个回合的胜负走势（A = 霓虹狼，B = 赤蝰） */
let ROUNDS = [
  'A','A','B','A','B','B','A','A','B','A','A','B','B','A','A',
  'B','A','A','B','B','A','B','A','A','B','A','B','B','A'
];

/* ------------------------------------------------------------
   2. 十位选手数据：每人一份完全独立的报告
------------------------------------------------------------ */
let PLAYERS = [
  {
    id: 'frost', name: 'Frost', cn: '林寒', team: 'A', role: 'AWPer', roleCn: '狙击手',
    badge: '全场 MVP', rating: 1.42, grade: 'S', rank: 1,
    k: 25, d: 11, a: 4, hs: 28, adr: 94.6, kast: 76.2, fk: 10, clutch: 3,
    share: 24.7,
    comp: { rifle: 12, awp: 58, pistol: 6, util: 10, wall: 14 },
    money: { spend: 4750, equip: 5320, survive: 48 },
    util: { flash: 32, smoke: 21, molotov: 12, he: 14, eff: 84 },
    radar: [96, 84, 72, 88, 70],
    vs: 'vortex',
    duelNote: '同位置狙击对位，Frost 用首杀产量与残局处理压过 Vortex，空枪后的二次架点也更稳。',
    ai: {
      quote: '一把狙，撑起了整支队伍的空间与节奏。',
      good: '全场 10 次首杀、3 次残局收割，CT 半场用中路与 B 二楼的架点连续打停对手的第一波进攻。',
      bad: '第 21 回合强起局盲狙前压被 Ash 反清，直接送出 A 点控制权；两次过度前顶让队伍在 5v4 优势下被迫回防。',
      weak: '手枪局影响力偏低（0 次首杀），面对双人夹击时后撤路线偏激进，空枪回合容易连续丢分。',
      tip: '把前压频率控制在每半场 2 次以内，优先用道具换信息；补练 USP 与沙鹰的一发精度，抬高手枪局下限。'
    }
  },
  {
    id: 'kaze', name: 'Kaze', cn: '陈风', team: 'A', role: 'Entry', roleCn: '突破手',
    badge: '突破尖刀', rating: 1.22, grade: 'A+', rank: 2,
    k: 19, d: 14, a: 6, hs: 61, adr: 85.3, kast: 71.4, fk: 8, clutch: 1,
    share: 22.3,
    comp: { rifle: 66, awp: 0, pistol: 15, util: 7, wall: 12 },
    money: { spend: 3980, equip: 4310, survive: 39 },
    util: { flash: 41, smoke: 18, molotov: 9, he: 17, eff: 76 },
    radar: [90, 74, 66, 58, 68],
    vs: 'ash',
    duelNote: '两名突破手的正面对枪接近，Kaze 的爆头率与道具衔接让他的突破更有后续。',
    ai: {
      quote: '第一个进点的人，也是第一个把优势打出来的人。',
      good: '突破成功率 61.5%，8 次首杀里有 5 次来自 A 点爆弹；61% 的爆头率让对手近点架枪几乎失效。',
      bad: '第 12、19 回合两次未等道具落地就 dry peek，开局白给；下半场一次绕后脱节，把 4v4 拖成 4v5。',
      weak: '被闪白后的应对偏直线，遭遇双架时生存率仅 31%；助攻偏少，和队友的串联不足。',
      tip: '与 Beacon 固定双人爆弹流程，坚持先道具后身位；专门练被白后的反向撤离与二次补枪。'
    }
  },
  {
    id: 'mute', name: 'Mute', cn: '苏墨', team: 'A', role: 'Lurker', roleCn: '自由人',
    badge: '残局大师', rating: 1.10, grade: 'A-', rank: 3,
    k: 17, d: 15, a: 7, hs: 47, adr: 78.2, kast: 74.1, fk: 4, clutch: 4,
    share: 20.4,
    comp: { rifle: 58, awp: 0, pistol: 18, util: 8, wall: 16 },
    money: { spend: 4120, equip: 4520, survive: 44 },
    util: { flash: 26, smoke: 24, molotov: 11, he: 9, eff: 81 },
    radar: [78, 88, 74, 92, 72],
    vs: 'nox',
    duelNote: 'Nox 的绕后嗅觉不差，但 Mute 把每一次机会换成了实打实的回合胜利。',
    ai: {
      quote: '不吵不闹，却总在对手最松懈的地方出现。',
      good: '4 次 1vX 残局全部拿下，残局成功率 66.7%；B 点单摸 7 次成功 5 次，牵制了对手至少两个防守身位。',
      bad: '第 9 回合摸点过早被 Halo 反蹲，丢掉中路夹击的时间窗；两次绕后与主队脱节被抓单。',
      weak: '正面对枪胜率仅 48%，开局 20 秒内的信息贡献偏低，队伍前段容易陷入被动。',
      tip: '把摸点时间固定在第一波道具之后；增加与 Pulse 的小道双人控制，减少无信息单走。'
    }
  },
  {
    id: 'beacon', name: 'Beacon', cn: '何塔', team: 'A', role: 'IGL', roleCn: '指挥',
    badge: '战术大脑', rating: 0.98, grade: 'B+', rank: 4,
    k: 13, d: 16, a: 11, hs: 39, adr: 66.8, kast: 69.3, fk: 3, clutch: 1,
    share: 17.4,
    comp: { rifle: 49, awp: 0, pistol: 22, util: 11, wall: 18 },
    money: { spend: 3450, equip: 3680, survive: 36 },
    util: { flash: 22, smoke: 31, molotov: 14, he: 12, eff: 88 },
    radar: [62, 94, 90, 76, 88],
    vs: 'gear',
    duelNote: '指挥对位看的是执行率，Beacon 的道具有效率高出 5 个百分点，优势回合没有被浪费。',
    ai: {
      quote: '数据不亮眼，但每一次叫停都在为队伍省下一个回合。',
      good: '长枪局战术执行率 78%，两次关键暂停后连拿 3 分；88% 的道具有效率让每一次封点烟雾都物有所值。',
      bad: '第 23 回合对手强起时选择慢打，被 Vortex 狙掉两人；一次 eco 局强行拼枪，丢掉本可保下的双枪。',
      weak: '个人对枪 0.81 K/D，残局决策偏保守；中期信息不足时容易重复同一套默认。',
      tip: '为 Mirage 增加两套中期变招（中路快夹、A 点假打），并把经济局的保枪指令明确到人。'
    }
  },
  {
    id: 'pulse', name: 'Pulse', cn: '江野', team: 'A', role: 'Support', roleCn: '辅助',
    badge: '道具工兵', rating: 0.88, grade: 'B-', rank: 5,
    k: 9, d: 15, a: 9, hs: 44, adr: 58.4, kast: 66.8, fk: 2, clutch: 0,
    share: 15.2,
    comp: { rifle: 44, awp: 0, pistol: 24, util: 14, wall: 18 },
    money: { spend: 3260, equip: 3410, survive: 33 },
    util: { flash: 38, smoke: 27, molotov: 16, he: 13, eff: 91 },
    radar: [58, 72, 96, 54, 90],
    vs: 'halo',
    duelNote: '辅助对位数据都不亮眼，Pulse 的补枪与道具效率是霓虹狼能稳住下限的原因。',
    ai: {
      quote: '所有看不见的脏活，最后都变成了队友的击杀。',
      good: '91% 道具有效率全队第一，38 颗闪光为 Kaze 创造 11 次无伤进点；补枪成功率 68%，是最稳的第二枪。',
      bad: '第 6 回合烟雾封错窗口，让 Frost 被对面狙击手白拿；两次残局道具交叠，浪费了唯一的燃烧瓶。',
      weak: '个人输出只有 58.4 ADR，1v1 对枪胜率 39%；经济局经常第一个掉人，抗压能力不足。',
      tip: '固定三套 Mirage 道具模板反复打磨；练枪重点放在 USP 与沙鹰的一发精度，先把经济局站住。'
    }
  },
  {
    id: 'vortex', name: 'Vortex', cn: '罗刹', team: 'B', role: 'AWPer', roleCn: '狙击手',
    badge: '最强火力', rating: 1.24, grade: 'A', rank: 1,
    k: 20, d: 15, a: 3, hs: 33, adr: 88.1, kast: 70.2, fk: 8, clutch: 2,
    share: 24.5,
    comp: { rifle: 16, awp: 52, pistol: 8, util: 9, wall: 15 },
    money: { spend: 4680, equip: 5140, survive: 41 },
    util: { flash: 28, smoke: 19, molotov: 10, he: 15, eff: 79 },
    radar: [92, 78, 64, 80, 58],
    vs: 'frost',
    duelNote: 'Vortex 的首杀产量与 Frost 接近，但空枪回合的损失更大，整场对位略处下风。',
    ai: {
      quote: '输了比赛，但他让对手每一次过点都必须先想清楚。',
      good: '8 次首杀并列全场第二，B 二楼开局狙拿到 6 次人数优势；两次 1v2 残局成功，是赤蝰唯一稳定的上限。',
      bad: '第 18 回合空枪后没有及时换点，被 Kaze 反清；两次人数优势时继续架死点，错过回防时机。',
      weak: 'KAST 只有 70.2%，空枪回合几乎等于白给；和队友的道具联动少，首杀多靠个人能力。',
      tip: '建立空枪后的固定撤退路线，让 Gear 配一颗保命闪；增加与 Ash 的 A 点双人狙步组合。'
    }
  },
  {
    id: 'ash', name: 'Ash', cn: '灰', team: 'B', role: 'Entry', roleCn: '突破手',
    badge: '首杀机器', rating: 1.06, grade: 'B+', rank: 2,
    k: 16, d: 16, a: 5, hs: 57, adr: 79.6, kast: 66.4, fk: 7, clutch: 0,
    share: 22.1,
    comp: { rifle: 62, awp: 0, pistol: 17, util: 8, wall: 13 },
    money: { spend: 3890, equip: 4120, survive: 34 },
    util: { flash: 36, smoke: 16, molotov: 8, he: 14, eff: 72 },
    radar: [86, 66, 58, 52, 60],
    vs: 'kaze',
    duelNote: 'Ash 的爆头率高于 Kaze，可突破成功率与团队串联拖累了整体对位表现。',
    ai: {
      quote: '敢打，但还差一点算得清。',
      good: '7 次首杀里 4 次来自 T 方 B 点快攻，57% 爆头率在近点对枪中优势明显；22 次突破尝试为队伍拉开空间。',
      bad: '第 11 回合未清近点就冲进包点，被 Mute 反杀；两次 5v4 时抢人头脱节，让对手完成翻盘。',
      weak: '突破成功率只有 48%，被道具限制后输出断档；全场 5 次助攻，团队配合度偏低。',
      tip: '把突破前的清点流程标准化（近点—角落—高台）；人数优势时跟随 IGL 节奏，而不是单点强开。'
    }
  },
  {
    id: 'nox', name: 'Nox', cn: '夜岚', team: 'B', role: 'Lurker', roleCn: '自由人',
    badge: '幽灵游走', rating: 0.97, grade: 'B', rank: 3,
    k: 14, d: 17, a: 6, hs: 51, adr: 73.4, kast: 67.9, fk: 3, clutch: 2,
    share: 20.4,
    comp: { rifle: 57, awp: 0, pistol: 19, util: 9, wall: 15 },
    money: { spend: 4020, equip: 4260, survive: 38 },
    util: { flash: 24, smoke: 22, molotov: 9, he: 8, eff: 74 },
    radar: [74, 86, 70, 84, 64],
    vs: 'mute',
    duelNote: 'Nox 拿到不少绕后机会，却没能像 Mute 那样把机会转成残局胜利。',
    ai: {
      quote: '有灵性的一手绕后，但队伍等不到他收网。',
      good: 'B 点单摸成功率 57%，两次在对手 eco 局从背后打掉关键枪械；2 次残局拿下，嗅觉是赤蝰最好的。',
      bad: '第 14 回合绕后过慢，队伍已在 A 点全灭；两次与 Halo 位置重叠，导致 B 点完全真空。',
      weak: 'ADR 73.4 但 KAST 只有 67.9%，参与度不足；正面对枪 0.82 K/D，硬碰硬偏弱。',
      tip: '给绕后设定明确时间点（默认 35 秒），超时必须回位；与 Halo 演练交叉站位，避免信息盲区。'
    }
  },
  {
    id: 'gear', name: 'Gear', cn: '齿轮', team: 'B', role: 'IGL', roleCn: '指挥',
    badge: '场上指挥', rating: 0.85, grade: 'B-', rank: 4,
    k: 12, d: 18, a: 10, hs: 36, adr: 62.9, kast: 64.1, fk: 2, clutch: 0,
    share: 17.5,
    comp: { rifle: 47, awp: 0, pistol: 23, util: 12, wall: 18 },
    money: { spend: 3380, equip: 3510, survive: 31 },
    util: { flash: 20, smoke: 28, molotov: 13, he: 10, eff: 83 },
    radar: [56, 90, 88, 66, 82],
    vs: 'beacon',
    duelNote: '两名指挥的枪法都不占优，Gear 在道具与暂停调度上仍差 Beacon 一档。',
    ai: {
      quote: '思路在，但手里的枪和场上的节奏没跟上。',
      good: '83% 的道具有效率，两次强起局用 B 点快攻拿到关键分；暂停后首回合胜率 60%。',
      bad: '第 25 回合对手 eco 时叫了慢打，被 Pulse 的燃烧瓶拖死；一次 5v3 优势回合拆分过细，被逐个击破。',
      weak: '个人 0.67 K/D，是全场对枪最吃亏的指挥；中期信息依赖 Nox，自己很少主动拿信息。',
      tip: '把优势回合简化为两套快攻脚本；每天固定 20 分钟 aim_botz 与预瞄练习，先把自己的枪稳住。'
    }
  },
  {
    id: 'halo', name: 'Halo', cn: '光环', team: 'B', role: 'Support', roleCn: '辅助',
    badge: '默默托底', rating: 0.78, grade: 'C+', rank: 5,
    k: 9, d: 17, a: 7, hs: 40, adr: 56.2, kast: 61.3, fk: 1, clutch: 0,
    share: 15.5,
    comp: { rifle: 41, awp: 0, pistol: 26, util: 15, wall: 18 },
    money: { spend: 3140, equip: 3260, survive: 29 },
    util: { flash: 34, smoke: 25, molotov: 14, he: 11, eff: 86 },
    radar: [48, 68, 92, 44, 84],
    vs: 'pulse',
    duelNote: 'Halo 的道具做得不差，但对枪与残局全面落后 Pulse，是赤蝰最明显的一环。',
    ai: {
      quote: '道具做得不错，但对枪这一关还没过。',
      good: '86% 道具有效率，34 颗闪光为 Ash 创造 9 次进点机会；两次关键拆包拖延，为队伍争取到回防时间。',
      bad: '第 8 回合独自守 B 被 Mute 摸穿，没有及时呼叫轮转；第 22 回合拆包未清角落，被 Frost 一枪带走。',
      weak: '全场最低 0.53 K/D 与 56.2 ADR，1v1 胜率 31%；残局 0 次成功，抗压环节明显不足。',
      tip: '每天 30 分钟死斗补基础枪法；守点养成“先报告、再换位”的习惯，残局从 1v1 拆包场景开始练。'
    }
  }
];

const GRADE_COLOR = {
  'S': '#FF4D5E', 'A+': '#93C5FD', 'A': '#60A5FA', 'A-': '#3B82F6',
  'B+': '#94A3B8', 'B': '#7C8AA0', 'B-': '#64748B', 'C+': '#FDA4AF'
};

const REVIEW_BLOCKS = [
  { key: 'good', title: '本场亮点', color: '#60A5FA', icon: '<path d="M12 3l2.1 5.2 5.4.5-4.1 3.6 1.2 5.2L12 14.8 7.4 17.5l1.2-5.2-4.1-3.6 5.4-.5L12 3z" stroke-linejoin="round"/>' },
  { key: 'bad', title: '关键失误', color: '#FF4D5E', icon: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke-linejoin="round"/><path d="M12 9v4M12 17h.01" stroke-linecap="round"/>' },
  { key: 'weak', title: '能力短板', color: '#94A3B8', icon: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M5 5l14 14" stroke-linecap="round"/>' },
  { key: 'tip', title: '提升建议', color: '#93C5FD', icon: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 7h6v6" stroke-linecap="round" stroke-linejoin="round"/>' }
];

/* ------------------------------------------------------------
   3. 通用渲染工具
------------------------------------------------------------ */
