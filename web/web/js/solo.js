/* ============================================================
   个人采集报告 · match.json（mode: "solo" / schemaVersion: 3）
   —— 由 personal.html 的「导入 JSON」按钮触发

   数据来源：csgo_data 采集器导出的 match.json
   页面原有指标里 GSI 无法提供的几项（伤害、首杀、残局、对位）
   按可观测字段替换，并在标题上写明，避免出现编造数据：
     首杀        → 多杀回合（groupB.multi）
     伤害构成    → 武器分档（groupD.weapons）
     对位对比    → CT / T 双边（rounds[].side）
     道具使用    → 道具配置率（rounds[].nades）
     团队伤害占比→ 装备收益（groupC.equipYield）
     残局        → 回合击杀稳定性（groupD.consistency）
   未插入文件时页面仍展示 data.js 里的演示数据。
   ============================================================ */

var SOLO_REPORT = null;

/* 与页面主题一致的主色：az 电光蓝 / cr 猩红 / 深色底（见 css/base.css） */
var SOLO_AZ = '#3B82F6';
var SOLO_AZ_SOFT = '#93C5FD';
var SOLO_AZ_DEEP = '#1D4ED8';
var SOLO_CR = '#FF3B4E';
var SOLO_CR_SOFT = '#FF8A96';
var SOLO_MUTED = '#94A3B8';

/* 折叠块用的箭头（展开时由 CSS 旋转 90°） */
var CHEVRON = '<svg class="chev h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"></path></svg>';

/* ---------- 基础工具 ---------- */
function soloNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function soloFormat(v, decimals, unit) {
  return soloNumber(v) ? v.toFixed(decimals === undefined ? 0 : decimals) + (unit || '') : '未采集';
}

function soloSample(v, n, decimals, unit) {
  return n === 0 ? '无样本' : soloFormat(v, decimals, unit);
}

/* ---------- 能力雷达（维度与标签来自 groupE，支持 3–5 维） ---------- */
function soloRadarSVG(values, labels, color) {
  var main = color || SOLO_AZ;
  var n = labels.length;
  var cx = 150, cy = 112, R = 74;
  var point = function (i, ratio) {
    var angle = -Math.PI / 2 + i * 2 * Math.PI / n;
    return [cx + Math.cos(angle) * R * ratio, cy + Math.sin(angle) * R * ratio];
  };
  var coords = function (p) { return p.map(function (v) { return v.toFixed(2); }).join(','); };
  var grid = [0.25, 0.5, 0.75, 1].map(function (scale) {
    return '<polygon points="' + labels.map(function (_, i) { return coords(point(i, scale)); }).join(' ') + '" fill="none" stroke="rgba(148,163,184,.18)"></polygon>';
  }).join('');
  var nodes = labels.map(function (label, i) {
    var end = point(i, 1), text = point(i, 1.3);
    return {
      label: label, end: end, text: text,
      anchor: Math.abs(text[0] - cx) < 8 ? 'middle' : (text[0] > cx ? 'start' : 'end')
    };
  });
  var axes = nodes.map(function (node) {
    return '<line x1="' + cx + '" y1="' + cy + '" x2="' + node.end[0] + '" y2="' + node.end[1] + '" stroke="rgba(148,163,184,.18)"></line>' +
      '<text x="' + node.text[0] + '" y="' + (node.text[1] + 4) + '" text-anchor="' + node.anchor + '" fill="#64748B" font-size="11">' + esc(node.label) + '</text>';
  }).join('');
  var known = values.filter(soloNumber).length;
  /* 沿用演示报告的能力雷达动效：.radar-shape 整体展开 + .radar-dot 依次弹出 */
  var shape = known === n
    ? '<polygon class="radar-shape" data-radar-values="' + values.join(',') + '" points="' + values.map(function (v, i) { return coords(point(i, v / 100)); }).join(' ') +
      '" fill="' + main + '" fill-opacity=".16" stroke="' + main + '" stroke-width="1.8" stroke-linejoin="round"></polygon>'
    : '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" fill="#94A3B8" font-size="10">' + (known ? '维度缺失，不连线' : '未采集') + '</text>';
  var dots = values.map(function (v, i) {
    if (!soloNumber(v)) return '';
    var p = point(i, v / 100);
    return '<circle class="radar-dot" style="--i:' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="2.5" fill="' + main + '"><title>' + esc(labels[i]) + ' ' + soloFormat(v, 1) + '</title></circle>';
  }).join('');
  var height = Math.max.apply(null, nodes.map(function (node) { return node.text[1] + 4; })) + 24;
  return '<svg viewBox="0 0 300 ' + height.toFixed(0) + '" class="mx-auto w-full max-w-[300px]" role="img" aria-label="能力雷达（' + n + '维，自定义）">' + grid + axes + shape + dots + '</svg>';
}

/* ---------- 按阵营统计（CT / T） ---------- */
function soloSides(rounds, side) {
  var rows = rounds.filter(function (r) { return r.side === side; });
  var killRows = rows.filter(function (r) { return soloNumber(r.kills); });
  var kdRows = rows.filter(function (r) { return soloNumber(r.kills) && soloNumber(r.deaths); });
  var wins = rows.filter(function (r) { return typeof r.won === 'boolean'; });
  var survival = rows.filter(function (r) { return typeof r.survived === 'boolean'; });
  var k = kdRows.length ? kdRows.reduce(function (sum, r) { return sum + r.kills; }, 0) : null;
  var d = kdRows.length ? kdRows.reduce(function (sum, r) { return sum + r.deaths; }, 0) : null;
  var kd = kdRows.length ? k / Math.max(1, d) : null;
  return {
    n: rows.length, k: k, d: d, kdN: kdRows.length, winN: wins.length, survivalN: survival.length,
    kpr: killRows.length ? killRows.reduce(function (sum, r) { return sum + r.kills; }, 0) / killRows.length : null,
    kprN: killRows.length,
    kd: kd,
    kdText: soloFormat(kd, 2),
    win: wins.length ? wins.filter(function (r) { return r.won; }).length / wins.length * 100 : null,
    survival: survival.length ? survival.filter(function (r) { return r.survived; }).length / survival.length * 100 : null
  };
}

/* ---------- 道具配置率：该道具在已知回合中的携带比例 ---------- */
function soloInventory(rounds, key) {
  var known = rounds.filter(function (r) { return r.nades && soloNumber(r.nades[key]); });
  var present = known.filter(function (r) { return r.nades[key] > 0; }).length;
  return { n: known.length, present: present, rate: known.length ? present / known.length * 100 : null };
}

/* ---------- 校验：只接受采集器导出的单人报告 ---------- */
function validateSoloReport(raw) {
  var object = function (v, path) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(path + ' 必须是对象');
    return v;
  };
  var array = function (v, path, max) {
    if (!Array.isArray(v) || v.length > max) throw new Error(path + ' 必须是数组，最多 ' + max + ' 项');
    return v;
  };
  var numbers = function (obj, keys, max, integer, path) {
    keys.forEach(function (key) {
      var v = obj[key];
      if (v == null) return;
      if (!soloNumber(v) || v < 0 || v > max || (integer && !Number.isInteger(v))) {
        throw new Error(path + '.' + key + ' 必须是范围内的数值或 null');
      }
    });
  };
  var strings = function (obj, keys, path) {
    keys.forEach(function (key) {
      if (obj[key] != null && (typeof obj[key] !== 'string' || obj[key].length > 4096)) {
        throw new Error(path + '.' + key + ' 必须是文本（最多 4096 字符）');
      }
    });
  };

  object(raw, '报告');
  if (raw.mode !== 'solo') throw new Error('这不是单人采集报告：mode 应为 "solo"');
  if (raw.schemaVersion !== 3) {
    throw new Error('该报告是 schemaVersion ' + (raw.schemaVersion === undefined ? '未知' : raw.schemaVersion) +
      ' 的旧格式，页面只支持 v3。请先在 csgo_data 里重建：node collector.js --rebuild "该场目录\\state.json" --output data/rebuilt');
  }
  ['meta', 'coverage', 'sampleSizes', 'groupA', 'groupB', 'groupC', 'groupD', 'groupE'].forEach(function (key) { object(raw[key], key); });
  if (raw.meta.metricsVersion !== '2.2') {
    throw new Error('该报告指标版本为 ' + (raw.meta.metricsVersion || '缺失') +
      '，需要 2.2。请用 node collector.js --rebuild "该场目录\\state.json" --output data/rebuilt 生成新报告（原文件无需覆盖）');
  }
  object(raw.groupF, 'groupF');
  var a = raw.groupA, b = raw.groupB, c = raw.groupC, d = raw.groupD;
  object(a.rhythm, 'groupA.rhythm');
  numbers(a.rhythm, ['maxWin', 'maxLose'], 256, true, 'groupA.rhythm');
  object(a.score, 'groupA.score');
  object(a.tight, 'groupA.tight');
  object(a.halves, 'groupA.halves');
  object(b.kda, 'groupB.kda');
  object(b.multi, 'groupB.multi');
  object(d.utility, 'groupD.utility');
  object(d.consistency, 'groupD.consistency');
  strings(raw.meta, ['map', 'steamid', 'playerName', 'status', 'metricsVersion', 'startedAt', 'endedAt'], 'meta');
  strings(raw, ['source'], '报告');
  numbers(raw.meta, ['roundCount'], 256, true, 'meta');
  numbers(a.score, ['my', 'enemy'], 256, true, 'groupA.score');
  numbers(a.tight, ['tight', 'loose'], 100, false, 'groupA.tight');
  numbers(a.tight, ['tightN', 'looseN', 'unknownN'], 256, true, 'groupA.tight');
  ['first', 'second', 'overtime'].forEach(function (key) {
    var h = object(a.halves[key], 'groupA.halves.' + key);
    numbers(h, ['n', 'my', 'enemy'], 256, true, key);
    numbers(h, ['kpr', 'kdRatio', 'avgEquip'], 1000000, false, key);
    numbers(h, ['winRate', 'survival'], 100, false, key);
  });
  numbers(b.kda, ['k', 'd', 'a'], 1000000, true, 'groupB.kda');
  numbers(b, ['kdRatio', 'kpr'], 1000000, false, 'groupB');
  numbers(b, ['hs'], 100, false, 'groupB');
  numbers(b.multi, ['2k', '3k', '4k', '5k'], 256, true, 'groupB.multi');
  numbers(c, ['avgEquip', 'equipYield'], 1000000, false, 'groupC');
  numbers(c, ['survival'], 100, false, 'groupC');
  array(c.economy, 'groupC.economy', 64).forEach(function (row) {
    object(row, '经济分档');
    strings(row, ['label'], '经济分档');
    numbers(row, ['n'], 256, true, '经济分档');
  });
  array(d.weapons, 'groupD.weapons', 64).forEach(function (row) {
    object(row, '武器分档');
    strings(row, ['type'], '武器分档');
    numbers(row, ['n'], 256, true, '武器分档');
    numbers(row, ['kdRatio', 'kpr'], 1000000, false, '武器分档');
    numbers(row, ['winRate'], 100, false, '武器分档');
  });
  numbers(d.utility, ['avg'], 1000000, false, 'groupD.utility');
  numbers(d.utility, ['richWin', 'poorWin'], 100, false, 'groupD.utility');
  numbers(d.utility, ['knownN', 'unknownN', 'richN', 'poorN'], 256, true, 'groupD.utility');
  numbers(d.consistency, ['stability'], 1, false, 'groupD.consistency');
  numbers(raw.groupE, ['kast'], 100, false, 'groupE');
  var radar = array(raw.groupE.radar, 'groupE.radar', 5);
  var radarLabels = array(raw.groupE.radarLabels, 'groupE.radarLabels', 5);
  if (radar.length !== radarLabels.length || radar.length < 3) throw new Error('雷达至少需要三个维度，且维度与标签数量必须一致');
  radar.forEach(function (v) { if (v !== null && (!soloNumber(v) || v < 0 || v > 100)) throw new Error('雷达值必须是 0–100 的数值或 null'); });
  radarLabels.forEach(function (v) { if (typeof v !== 'string' || !v.length || v.length > 32) throw new Error('雷达标签必须是 1–32 字符的文本'); });
  numbers(raw.sampleSizes, ['equipment', 'survival', 'headshots', 'weapons'], 256, true, 'sampleSizes');
  numbers(raw.coverage, ['frames', 'selfFrames', 'droppedPlayerFrames', 'rawRoundCount', 'validRoundCount'], 1000000000, true, 'coverage');
  numbers(raw.coverage, ['durationSeconds'], 1000000000, false, 'coverage');
  if (typeof raw.coverage.sampling === 'string') strings(raw.coverage, ['sampling'], 'coverage');
  else if (raw.coverage.sampling != null) object(raw.coverage.sampling, 'coverage.sampling');
  ['warnings', 'unavailable'].forEach(function (key) {
    if (raw[key] == null) return;
    array(raw[key], key, 256).forEach(function (text) { strings({ text: text }, ['text'], key); if (text == null) throw new Error(key + ' 只能包含文本'); });
  });
  var seen = new Set();
  array(raw.rounds, 'rounds', 256).forEach(function (round) {
    object(round, 'rounds[]');
    if (!Number.isInteger(round.n) || round.n < 0 || round.n > 255 || seen.has(round.n)) throw new Error('回合 n 必须是 0–255 的不重复整数');
    seen.add(round.n);
    if (round.side != null && round.side !== 'CT' && round.side !== 'T') throw new Error('回合 side 必须是 CT / T 或 null');
    numbers(round, ['kills', 'deaths', 'assists'], 1000000, true, 'rounds[]');
    ['survived', 'won'].forEach(function (key) {
      if (round[key] != null && typeof round[key] !== 'boolean') throw new Error('回合 ' + key + ' 必须是布尔值或 null');
    });
    if (round.nades != null) {
      object(round.nades, 'rounds[].nades');
      numbers(round.nades, ['flash', 'smoke', 'molotov', 'he', 'decoy', 'total'], 1000000, true, 'nades');
    }
  });
  var pir = object(raw.groupF.pir, 'groupF.pir');
  var grade = object(raw.groupF.grade, 'groupF.grade');
  var requiredNumber = function (value, max, integer, nullable, path) {
    if (nullable && value === null) return;
    if (!soloNumber(value) || value < 0 || value > max || (integer && !Number.isInteger(value))) throw new Error(path + ' 数值缺失或越界');
  };
  if (pir.name !== 'PIR' || pir.version !== '1.0' || pir.scale !== '0-2' || pir.official !== false || typeof pir.provisional !== 'boolean') {
    throw new Error('Rating 需要 PIR v1.0、0–2 刻度及自定义声明');
  }
  requiredNumber(pir.rating, 2, false, true, 'Rating');
  if (pir.rating !== null && Math.abs(pir.rating * 100 - Math.round(pir.rating * 100)) > 0.000001) throw new Error('Rating 必须先舍入到两位小数，避免显示值与等级不一致');
  requiredNumber(pir.sampleSize, 256, true, false, 'Rating.sampleSize');
  requiredNumber(pir.knownRounds, pir.sampleSize, true, false, 'Rating.knownRounds');
  requiredNumber(pir.knownWeight, 1, false, false, 'Rating.knownWeight');
  if (pir.sampleSize !== raw.rounds.length) throw new Error('Rating 样本量必须等于报告回合数');
  var components = array(pir.components, 'Rating.components', 4);
  if (components.length !== 4) throw new Error('Rating 必须包含四个分量');
  var keys = ['kills', 'assists', 'survival', 'multi'];
  components.forEach(function (component, i) {
    object(component, 'Rating 分量');
    if (component.key !== keys[i] || typeof component.label !== 'string' || component.label.length > 64 || typeof component.known !== 'boolean') throw new Error('Rating 分量标识无效');
    requiredNumber(component.reference, 1000000, false, false, 'Rating.reference');
    requiredNumber(component.weight, 1, false, false, 'Rating.weight');
    requiredNumber(component.knownN, pir.knownRounds, true, false, 'Rating.knownN');
    requiredNumber(component.value, 1000000, false, true, 'Rating.value');
    requiredNumber(component.ratio, 2, false, true, 'Rating.ratio');
    requiredNumber(component.weighted, 2, false, true, 'Rating.weighted');
    if (component.reference <= 0 || component.weight <= 0 || component.known !== (component.knownN > 0) ||
      [component.value, component.ratio, component.weighted].some(function (v) { return component.known ? v === null : v !== null; })) throw new Error('Rating 分量观测状态不一致');
  });
  var known = components.filter(function (component) { return component.known; });
  var knownWeight = Math.round(known.reduce(function (sum, component) { return sum + component.weight; }, 0) * 100) / 100;
  var missing = components.filter(function (component) { return !component.known; }).map(function (component) { return component.key; });
  array(pir.missing, 'Rating.missing', 4);
  if (JSON.stringify(pir.missing) !== JSON.stringify(missing) || Math.abs(components.reduce(function (sum, component) { return sum + component.weight; }, 0) - 1) > 0.000001 ||
    pir.knownWeight !== knownWeight || (pir.rating === null) !== (known.length === 0) || (pir.knownRounds === 0) !== (known.length === 0)) throw new Error('Rating 缺失分量或权重不一致');
  var minKnownN = known.length ? Math.min.apply(null, known.map(function (component) { return component.knownN; })) : 0;
  if (pir.provisional !== (pir.knownRounds < 5 || minKnownN < 5)) throw new Error('Rating 小样本标记不一致');
  if (grade.version !== '1.0' || grade.official !== false || grade.scale !== 'S/A/B/C/D' || grade.rating !== pir.rating || grade.provisional !== pir.provisional) throw new Error('等级与 Rating 的版本、分数或样本标记不一致');
  var thresholds = array(grade.thresholds, '等级阈值', 5);
  if (thresholds.length !== 5) throw new Error('等级需要 S/A/B/C/D 五个阈值');
  thresholds.forEach(function (tier, i) {
    object(tier, '等级阈值');
    requiredNumber(tier.min, 2, false, false, '等级阈值');
    if (tier.letter !== ['S', 'A', 'B', 'C', 'D'][i] || (i > 0 && tier.min >= thresholds[i - 1].min) || (i === 4 && tier.min !== 0)) throw new Error('等级阈值必须按 S/A/B/C/D 递减至 0');
  });
  var expectedGrade = pir.rating === null ? null : thresholds.find(function (tier) { return pir.rating >= tier.min; }).letter;
  if (grade.letter !== expectedGrade) throw new Error('等级与 Rating 阈值不一致');
  return raw;
}

/* ---------- 进度条入场：进入视野后从 0 生长到目标宽度 ----------
   与 CT / T 拉锯条同一套触发方式：先停在 0，由 IntersectionObserver 加 .is-grown 播放生长动画 */
function playSoloBars(root) {
  var scope = root || document;
  var bars = [].slice.call(scope.querySelectorAll('.bar-fill:not(.is-grown)'));
  if (!bars.length) return;
  var reduce = /[?&]motion=(off|0)(&|$)/.test(window.location.search) &&
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    bars.forEach(function (barEl) { barEl.classList.add('is-grown'); });
    return;
  }
  /* 观察轨道而不是条本身：条此时被 scaleX(0) 压成零宽，包围盒面积为零会一直判定不相交 */
  var tracks = bars.map(function (barEl) { return barEl.parentElement || barEl; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var fill = entry.target.querySelector ? entry.target.querySelector('.bar-fill') : null;
      if (fill) fill.classList.add('is-grown');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.3 });
  tracks.forEach(function (track) { io.observe(track); });
}

/* ---------- 雷达入场：进入视野后从中心生长，维度点随后依次弹出 ---------- */
function playSoloRadar(root) {
  var scope = root || document;
  var svg = scope.querySelector('svg[aria-label^="能力雷达"]');
  if (!svg || svg.classList.contains('is-grown')) return;
  var reduce = /[?&]motion=(off|0)(&|$)/.test(window.location.search) &&
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    svg.classList.add('is-grown');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-grown');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.35 });
  io.observe(svg);
}

/* ---------- 渲染个人采集报告 ---------- */
function renderCollectedSoloReport(data) {
  var a = data.groupA, b = data.groupB, c = data.groupC, d = data.groupD;
  var meta = data.meta, coverage = data.coverage, samples = data.sampleSizes;
  var rounds = data.rounds, utility = d.utility;
  var pir = data.groupF.pir, grade = data.groupF.grade;
  var ratingText = soloFormat(pir.rating, 2);
  var gradeColor = GRADE_COLOR[grade.letter] || SOLO_MUTED;
  var resultN = rounds.filter(function (r) { return typeof r.won === 'boolean'; }).length;
  var name = meta.playerName || '未采集昵称';
  var nameNote = '个人采集 · 角色 / 战队 / 队内排名：未采集 · SteamID ' + (meta.steamid || '未采集');
  var status = meta.status === 'complete' ? '已结束（complete，不代表所有指标完整或精确）'
    : meta.status === 'partial' ? '部分采集（partial）' : (meta.status || '未提供状态');
  var statusShort = meta.status === 'complete' ? '采集已结束' : meta.status === 'partial' ? '部分采集' : (meta.status || '状态未知');
  var multiValues = ['2k', '3k', '4k', '5k'].map(function (key) { return b.multi[key]; });
  var multi = multiValues.every(soloNumber) ? multiValues.reduce(function (sum, v) { return sum + v; }, 0) : null;
  var hs = samples.headshots === 0 ? null : b.hs;
  var survival = samples.survival === 0 ? null : c.survival;
  var equip = samples.equipment === 0 ? null : c.avgEquip;
  var ct = soloSides(rounds, 'CT'), t = soloSides(rounds, 'T');
  var pct = function (v) { return soloFormat(v, 1, '%'); };
  var small = function (text) { return '<p class="mt-1.5 text-[10px] leading-[1.65] text-slate-500 break-words">' + esc(text) + '</p>'; };
  var tile = function (label, value, color) {
    return '<div class="flex min-w-0 flex-col rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5 transition hover:border-white/10">' +
      '<p class="text-[9.5px] leading-[1.5] text-slate-500">' + esc(label) + '</p>' +
      '<p class="num mt-auto pt-1 text-[15px] leading-none text-slate-200 break-words" data-count-up' + (color ? ' style="color:' + color + '"' : '') + '>' + esc(value) + '</p></div>';
  };
  var meter = function (value, color, height) {
    var h = height || 'h-1';
    return soloNumber(value) ? bar(Math.max(0, Math.min(100, value)), color || SOLO_AZ, h) : '<div class="' + h + ' rounded-full bg-white/5"></div>';
  };
  var row = function (label, value, note, amount, color, height) {
    return '<div class="mt-2.5"><div class="flex flex-wrap items-baseline justify-between gap-2 text-[10px]"><span class="text-slate-500">' + esc(label) +
      '</span><span class="num text-[13px] text-slate-200" data-count-up>' + esc(value) + '</span></div><div class="mt-1.5">' + meter(amount, color, height) + '</div>' + (note ? small(note) : '') + '</div>';
  };
  var panel = function (title, body) {
    return '<div class="panel-soft p-4"><p class="text-[10px] uppercase tracking-wider text-slate-500">' + esc(title) + '</p>' + body + '</div>';
  };

  /* 页面头部：选手名 / 比分 / 半场 / 数据源都由这里接管 */
  setText('soloName', name);
  setText('soloSubtitle', (meta.map || '地图未采集') + ' · ' + rounds.length + ' 个已收录回合 · 仅本人采集报告，不含其他九位选手数据');
  setText('soloKdaChip', [b.kda.k, b.kda.d, b.kda.a].map(function (v) { return soloFormat(v); }).join(' / '));
  setText('soloRatingChip', 'Rating ' + ratingText + ' · 自定义' + (pir.rating !== null && pir.provisional ? ' · 暂定' : ''));
  setText('soloScoreA', soloFormat(a.score.my));
  setText('soloScoreB', soloFormat(a.score.enemy));
  if ($('soloScoreA')) $('soloScoreA').style.color = '#F8FAFC';
  if ($('soloScoreB')) $('soloScoreB').style.color = '#94A3B8';
  var halfScore = function (h) { return h.n === 0 ? '无样本' : soloFormat(h.my) + ':' + soloFormat(h.enemy) + '（' + soloFormat(h.n) + ' 回合）'; };
  setText('soloContextText', '报告比分 · 上半 ' + halfScore(a.halves.first) + ' · 下半 ' + halfScore(a.halves.second) + ' · 加时 ' + halfScore(a.halves.overtime));
  setText('soloFootnote', '个人页使用真实观测与明确标注的替代指标；Rating 使用 PIR 算法，等级和雷达均为自定义、非官方。未提供的伤害、战术事件等不补造。团队页为独立演示或此前导入的数据。');

  var warningText = [
    '历史装备与道具限制：旧回合缺少首次 live 快照时无法追溯修正；保留原报告装备值与经济分档，不补算、不改写旧值。',
    '爆头率为同回合配对观测近似；KAST 缺少 Trade，使用回合胜利替代，可能偏高。完整状态不代表精确统计。',
    '道具配置率仅为库存存在率，不是投掷次数、命中或效果；按每种道具字段各自的已知回合数作分母。'
  ];
  var sampling = coverage.sampling == null ? '未采集'
    : (typeof coverage.sampling === 'string' ? coverage.sampling : '已提供采样信息（详见源报告）');

  /* 采集范围与限制：默认折叠，放到报告卡下方，避免把首屏顶下去 */
  var limitations = '<details class="solo-details panel mt-4 border-az/25 p-4 lg:p-5">' +
    '<summary class="flex cursor-pointer flex-wrap items-center justify-between gap-2">' +
      '<span class="flex items-center gap-2 text-[12px] font-medium text-az-soft">' + CHEVRON + '采集范围与限制</span>' +
      '<span class="text-[10px] text-slate-500">' + esc(statusShort) + ' · ' + rounds.length + ' 回合 · 数据口径与警告</span>' +
    '</summary>' +
    '<div class="mt-3">' +
    '<div class="flex flex-wrap items-center justify-between gap-2"><p class="text-[11px] text-slate-400">本次采集的可信范围</p><span class="chip max-w-full !whitespace-normal break-words">' + esc(status) + '</span></div>' +
    small('来源：' + (data.source || '未标明') + ' · 指标版本：' + (meta.metricsVersion || '未标明') + ' · 报告回合数 ' + soloFormat(meta.roundCount) + ' / 已收录 ' + rounds.length) +
    small(nameNote) +
    small('帧数 ' + soloFormat(coverage.frames) + ' · 本人帧 ' + soloFormat(coverage.selfFrames) + ' · 身份过滤帧 ' + soloFormat(coverage.droppedPlayerFrames) + '（droppedPlayerFrames：排除非本人身份，不是网络丢包）') +
    small('有效 / 原始回合 ' + soloFormat(coverage.validRoundCount) + ' / ' + soloFormat(coverage.rawRoundCount) + ' · 覆盖时长 ' + soloFormat(coverage.durationSeconds, 0, ' 秒') + ' · sampling：' + sampling) +
    small('时间：' + (meta.startedAt || '未采集') + ' — ' + (meta.endedAt || '未采集')) +
    small('已知样本：装备 ' + soloFormat(samples.equipment) + ' · 存活 ' + soloFormat(samples.survival) + ' · 爆头 ' + soloFormat(samples.headshots) + ' · 武器 ' + soloFormat(samples.weapons) + ' 回合') +
    '<ul class="mt-2.5 space-y-1.5 text-[11px] leading-5 text-slate-300 break-words">' + warningText.map(function (text) { return '<li>· ' + esc(text) + '</li>'; }).join('') + '</ul>' +
    ((data.warnings || []).length ? '<details class="mt-2.5 text-[11px] leading-5 text-slate-300"><summary class="cursor-pointer text-az-soft">报告原始警告（' + data.warnings.length + ' 条，展开查看）</summary><ul class="mt-2 space-y-1.5 break-words">' +
      data.warnings.map(function (text) { return '<li>· ' + esc(text) + '</li>'; }).join('') + '</ul></details>' : '') +
    '</div></details>';

  /* Rating / 等级算法说明 */
  var ratingDetails = '<details class="border-b border-white/5 px-5 py-4 lg:px-6" id="soloRatingDetails"><summary class="cursor-pointer text-[11px] text-az-soft">Rating 与等级算法 · 自定义 / 非官方 · 查看基线与样本</summary>' +
    small('算法：PIR v' + pir.version + ' · 等级 v' + grade.version + ' · Rating 刻度 0–2，1.00 为声明的参考画像，不是 HLTV / Valve 官方评分，也不是百分制。') +
    small(pir.rating === null ? '没有有效观测：Rating 未采集，不生成等级。' : pir.provisional ? '暂定（provisional）：有效回合或某一已知分量不足 5 回合，评分与等级仅供参考。' : '有效回合及各已知分量达到 5 回合；这不代表已经完成大盘校准。') +
    small('有效回合 ' + pir.knownRounds + ' / ' + pir.sampleSize + ' · 已知权重 ' + soloFormat(pir.knownWeight * 100, 0, '%') + ' · 缺失分量：' + (pir.missing.length ? pir.missing.join('、') + '（排除并重归一权重，不补零）' : '无')) +
    '<div class="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">' + pir.components.map(function (component) {
      return '<div class="rounded-lg border border-white/5 p-3">' + tile(component.label, soloFormat(component.value, 4)) +
        small('参考 ' + soloFormat(component.reference, 2) + ' · 权重 ' + soloFormat(component.weight * 100, 0, '%') + ' · 已知 ' + component.knownN + ' / ' + pir.sampleSize + ' 回合') + '</div>';
    }).join('') + '</div>' +
    small('Rating = 已知分量的加权平均：每项观测 / 参考基线，上限 2；缺失分量不参与分子与分母。最终保留两位小数。') +
    small('等级按显示的 Rating 从高到低匹配：' + grade.thresholds.map(function (tier) { return tier.letter + ' ≥ ' + soloFormat(tier.min, 2); }).join('；') + '。这是启发式分段，不是官方段位或队内排名。') +
    small('校准状态：未校准。需积累 30–50 场同模式、非重复真实对局后，检查分布、分层偏差与稳定性；重建和重放不作为新增比赛。修改基线或权重须升级算法及指标版本。') + '</details>';

  /* 本场基础数据：一眼要看的指标常显，其余收进「更多指标」折叠块 */
  var moreMetrics = '<details class="solo-details mt-2.5 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">' +
    '<summary class="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">' +
      '<span class="flex items-center gap-1.5 text-slate-400">' + CHEVRON + '更多指标</span>' +
      '<span class="text-[9px] text-slate-600">多杀分布 · 稳定性 · 零击杀 · CV · 影响力</span>' +
    '</summary>' +
    '<div class="mt-2 space-y-1 text-[10px] leading-6 text-slate-500">' +
      '<p>多杀分布：<span class="num text-slate-200" data-count-up>' +
        multiValues.map(function (v, i) { return ['双杀', '三杀', '四杀', 'ACE'][i] + ' ' + soloFormat(v); }).join(' · ') + '</span></p>' +
      '<p>稳定性 <span class="num text-slate-200" data-count-up>' + soloFormat(d.consistency.stability, 2) + '</span>' +
        ' · 零击杀 <span class="num text-slate-200" data-count-up>' + pct(d.consistency.zeroRate) + '</span>' +
        ' · CV <span class="num text-slate-200" data-count-up>' + soloFormat(d.consistency.cv, 2) + '</span>' +
        ' · 影响力 <span class="num text-slate-200" data-count-up>' + soloFormat(data.groupE.impact, 3) + '</span>' +
        ' · APR <span class="num text-slate-200" data-count-up>' + soloFormat(b.apr, 2) + '</span></p>' +
    '</div>' +
    small('多杀分桶为恰好 2–5 杀的回合数；稳定性基于逐回合击杀波动；CV 越小越稳定；影响力为报告自定义评分，非官方。') +
    '</details>';

  var basic = panel('本场基础数据',
    '<div class="mt-2.5 grid grid-cols-4 divide-x divide-white/5 rounded-lg border border-white/5 bg-white/[0.02] py-2.5 text-center">' +
    '<div><p class="num text-[17px] leading-none text-white" data-count-up>' + soloFormat(b.kda.k) + '</p><p class="mt-1 text-[9px] text-slate-500">击杀</p></div>' +
    '<div><p class="num text-[17px] leading-none text-white" data-count-up>' + soloFormat(b.kda.d) + '</p><p class="mt-1 text-[9px] text-slate-500">死亡</p></div>' +
    '<div><p class="num text-[17px] leading-none text-white" data-count-up>' + soloFormat(b.kda.a) + '</p><p class="mt-1 text-[9px] text-slate-500">助攻</p></div>' +
    '<div><p class="num text-[17px] leading-none" style="color:' + SOLO_AZ_SOFT + '" data-count-up>' + soloFormat(b.kdRatio, 2) + '</p><p class="mt-1 text-[9px] text-slate-500">K / D</p></div>' +
    '</div>' +
    '<div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">' +
    tile('近似爆头率', pct(hs)) + tile('每回合击杀', soloFormat(b.kpr, 2)) +
    tile('近似 KAST', pct(data.groupE.kast)) + tile('存活率', pct(survival)) + '</div>' +
    row('装备收益 · 每千装备击杀', soloFormat(c.equipYield, 2), '配对回合击杀 ÷（装备总值 ÷ 1000），不是伤害转化率；条形按 2.00 满格，历史装备可能偏低。', soloNumber(c.equipYield) ? c.equipYield / 2 * 100 : null, SOLO_AZ, 'h-1.5') +
    moreMetrics);

  /* 经济与局势：分档明细折叠，先看条形趋势 */
  var econTable = c.economy.length
    ? '<details class="solo-details mt-2.5 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">' +
        '<summary class="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">' +
          '<span class="flex items-center gap-1.5 text-slate-400">' + CHEVRON + '经济分档明细</span>' +
          '<span class="text-[9px] text-slate-600">' + c.economy.length + ' 档 · 回合 / 胜率 / KPR</span>' +
        '</summary>' +
        '<div class="mt-2 space-y-1">' +
        '<div class="grid gap-2 px-2.5 text-[9px] text-slate-600" style="grid-template-columns:1.2fr .7fr .9fr .9fr">' +
          '<span>经济分档</span><span class="text-right">回合</span><span class="text-right">胜率</span><span class="text-right">KPR</span></div>' +
        c.economy.map(function (g) {
          return '<div class="grid items-center gap-2 rounded-md border border-white/5 px-2.5 py-1" style="grid-template-columns:1.2fr .7fr .9fr .9fr">' +
            '<span class="text-[10px] text-slate-300">' + esc(g.label || '未命名') + '</span>' +
            '<span class="num text-right text-[10px] text-slate-500" data-count-up>' + soloFormat(g.n) + '</span>' +
            '<span class="num text-right text-[10px]" style="color:' + SOLO_AZ_SOFT + '" data-count-up>' + soloSample(g.winRate, g.n, 1, '%') + '</span>' +
            '<span class="num text-right text-[10px] text-slate-400" data-count-up>' + soloSample(g.kpr, g.n, 2) + '</span>' +
          '</div>';
        }).join('') + '</div></details>'
    : small('经济分档：未采集');

  var streakTotal = (soloNumber(a.rhythm.maxWin) ? a.rhythm.maxWin : 0) + (soloNumber(a.rhythm.maxLose) ? a.rhythm.maxLose : 0);

  var economy = panel('经济与局势',
    row('平均装备价值', soloNumber(equip) ? '$' + equip.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '未采集', null, soloNumber(equip) ? equip / 6500 * 100 : null) +
    econTable +
    row('回合节奏 · 最长连胜 / 连败', resultN ? soloFormat(a.rhythm.maxWin) + ' / ' + soloFormat(a.rhythm.maxLose) : '无样本',
      null,
      resultN && streakTotal > 0 ? a.rhythm.maxWin / streakTotal * 100 : null) +
    row('焦灼局胜率', soloSample(a.tight.tight, a.tight.tightN, 1, '%'), null, a.tight.tightN ? a.tight.tight : null) +
    row('宽松局胜率', soloSample(a.tight.loose, a.tight.looseN, 1, '%'), null, a.tight.looseN ? a.tight.loose : null) +
    small('口径：装备按 $6,500 归一；节奏条形 = 最长连胜 ÷（连胜 + 连败）；焦灼 / 宽松按开局比分差分组的胜率；经济分档 n 为该档回合数。样本不足 5 回合的分档已在原始警告中标注。'));

  /* 能力雷达（三维：移除经济维度；标签与数值均取自报告） */
  var radarDims = data.groupE.radarLabels.map(function (label, i) {
    return { label: label, value: data.groupE.radar[i] };
  }).filter(function (dim) { return dim.label.trim() !== '经济'; });
  var radarValues = radarDims.map(function (dim) { return dim.value; });
  var radarLabels = radarDims.map(function (dim) { return dim.label; });
  var dimText = ['零', '一', '二', '三', '四', '五'][radarLabels.length] || radarLabels.length;
  var radarChart = radarLabels.length >= 3
    ? soloRadarSVG(radarValues, radarLabels, SOLO_AZ)
    : '<p class="py-8 text-center text-[10px] text-slate-500">维度不足三维，未绘制雷达</p>';
  var radar = panel('能力雷达（' + dimText + '维 · 自定义）', radarChart +
    '<div class="mt-1 grid gap-1 text-center" style="grid-template-columns:repeat(' + radarLabels.length + ',minmax(0,1fr))">' + radarLabels.map(function (label, i) {
      return '<div><p class="num text-[12px]" style="color:' + SOLO_AZ + '" data-count-up>' + soloFormat(radarValues[i], 1) + '</p>' +
        '<p class="mt-0.5 text-[8px] text-slate-600">' + esc(label) + '</p></div>';
    }).join('') + '</div>' +
    small('直接使用报告的 ' + radarLabels.join(' / ') + ' ' + dimText + '维，0–100 自定义参考尺度，非官方、未经校准；不等同于原来的枪法 / 意识 / 协同。') +
    small('输出结合 KPR 与近似爆头率；生存和协同含近似 KAST。零值画在中心，缺失维度不补零、不连成完整图形。'));

  /* 武器分档（替代伤害构成） */
  var weaponTotal = d.weapons.reduce(function (sum, w) { return sum + (soloNumber(w.n) ? w.n : 0); }, 0);
  var weapons = panel('武器分档表现 · KPR',
    '<div class="mt-3 space-y-3">' + (d.weapons.length ? d.weapons.map(function (w) {
      var amount = soloNumber(w.n) && weaponTotal > 0 ? w.n / weaponTotal * 100 : null;
      return '<div>' + small((w.type || '未命名武器') + ' · ' + soloFormat(w.n) + ' 回合 · KPR ' + soloSample(w.kpr, w.n, 2) + ' · K/D ' + soloSample(w.kdRatio, w.n, 2) + ' · 胜率 ' + soloSample(w.winRate, w.n, 1, '%')) + meter(amount) + '</div>';
    }).join('') : small('武器分档：未采集')) + '</div>' +
    small('按回合内最高等级活动枪械分档，KPR 是该类回合的平均击杀，不是该武器的实际击杀数或 ADR；条形表示回合占比，缺失击杀不计入 KPR 分母。'));

  /* CT / T 双边（替代对位对比）：蓝=CT 自中间向左生长，红=T 自中间向右生长 */
  var sideRows = [
    ['KPR', soloFormat(ct.kpr, 2), soloFormat(t.kpr, 2), soloNumber(ct.kpr) ? ct.kpr / 2 * 100 : null, soloNumber(t.kpr) ? t.kpr / 2 * 100 : null],
    ['K / D', ct.kdText, t.kdText, soloNumber(ct.kd) ? ct.kd / 2.5 * 100 : null, soloNumber(t.kd) ? t.kd / 2.5 * 100 : null],
    ['胜率', pct(ct.win), pct(t.win), ct.win, t.win],
    ['存活率', pct(ct.survival), pct(t.survival), ct.survival, t.survival]
  ];
  var sides = panel('CT / T 双边对比',
    small('CT ' + ct.n + ' / T ' + t.n + ' 回合 · 阵营未知 ' + (rounds.length - ct.n - t.n) + ' 回合') +
    '<div class="mt-3 space-y-2.5">' + sideRows.map(function (r) {
      var va = soloNumber(r[3]) ? r[3] : null;
      var vb = soloNumber(r[4]) ? r[4] : null;
      /* 按两侧较大值归一：避免 KPR / K/D 这类指标两侧都顶满，失去可读性 */
      var peak = Math.max(va || 0, vb || 0, 1);
      var pa = va === null ? 0 : Math.max(0, Math.min(100, va / peak * 100));
      var pb = vb === null ? 0 : Math.max(0, Math.min(100, vb / peak * 100));
      return '<div class="-mx-2 rounded-md px-2 py-1 transition-colors hover:bg-white/[0.02]">' +
        '<div class="mb-1 flex items-center justify-between gap-2 text-[10px]">' +
          '<span class="num" style="color:' + (soloNumber(r[3]) ? SOLO_AZ_SOFT : '#64748B') + '" data-count-up>' + esc(r[1]) + '</span>' +
          '<span class="text-slate-500">' + esc(r[0]) + '</span>' +
          '<span class="num" style="color:' + (soloNumber(r[4]) ? SOLO_CR_SOFT : '#64748B') + '" data-count-up>' + esc(r[2]) + '</span>' +
        '</div>' +
        '<div class="flex h-1 gap-1">' +
          '<div class="flex flex-1 justify-end rounded-full bg-white/5"><div class="cmp-fill cmp-fill-left h-full rounded-full" style="--glow:rgba(59,130,246,.42);width:' + pa + '%;background:' + SOLO_AZ + '"></div></div>' +
          '<div class="flex flex-1 rounded-full bg-white/5"><div class="cmp-fill cmp-fill-right h-full rounded-full" style="--glow:rgba(255,59,78,.42);width:' + pb + '%;background:' + SOLO_CR + '"></div></div>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>' +
    small('按每回合 side 分组，不把上下半场当作 CT / T。KPR 为该阵营已知击杀回合的均值，不是 ADR；条形以两侧较大值为满格，只表示相对高低。') +
    small('CT：配对击杀 / 死亡 ' + soloFormat(ct.k) + ' / ' + soloFormat(ct.d) + ' · KPR、K/D、胜负、存活已知 ' + ct.kprN + ' / ' + ct.kdN + ' / ' + ct.winN + ' / ' + ct.survivalN + ' 回合') +
    small('T：配对击杀 / 死亡 ' + soloFormat(t.k) + ' / ' + soloFormat(t.d) + ' · KPR、K/D、胜负、存活已知 ' + t.kprN + ' / ' + t.kdN + ' / ' + t.winN + ' / ' + t.survivalN + ' 回合'));

  /* 道具配置率（替代道具使用） */
  var util = panel('道具配置率',
    small('回合均 ' + soloFormat(utility.knownN === 0 ? null : utility.avg, 2, ' 颗') + ' · 库存已知 ' + soloFormat(utility.knownN) + ' / 未知 ' + soloFormat(utility.unknownN) + ' 回合') +
    '<div class="mt-3 grid grid-cols-2 gap-2">' + [['flash', '闪光弹'], ['smoke', '烟雾弹'], ['molotov', '燃烧弹'], ['he', '高爆雷']].map(function (entry) {
      var u = soloInventory(rounds, entry[0]);
      return '<div class="rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-2 transition hover:border-white/10">' +
        '<div class="flex items-baseline justify-between gap-2">' +
          '<span class="text-[9px] text-slate-500">' + entry[1] + '</span>' +
          '<span class="num text-[13px] text-slate-200" data-count-up>' + pct(u.rate) + '</span>' +
        '</div>' +
        '<div class="mt-1.5">' + meter(u.rate) + '</div>' +
        '<p class="mt-1.5 text-[9px] leading-4 text-slate-600">存在 ' + (u.n ? u.present : '未采集') + ' / 已知 ' + u.n + ' 回合</p>' +
      '</div>';
    }).join('') + '</div>' +
    row('带 ≥2 颗的回合胜率', soloSample(utility.richWin, utility.richN, 1, '%'), '样本 ' + soloFormat(utility.richN) + ' 回合', utility.richN === 0 ? null : utility.richWin) +
    small('带 <2 颗时 ' + soloSample(utility.poorWin, utility.poorN, 1, '%') + ' · 样本 ' + soloFormat(utility.poorN) + ' 回合；相关性而非因果。'));

  /* 复盘笔记：优先用报告里的 ai.cards（本地模型生成）；没有则继续“不编造”的兜底文案 */
  var AI_CARD_KEYS = { good: 'highlights', bad: 'mistakes', weak: 'weaknesses', tip: 'advice' };
  var ai = data.ai && typeof data.ai === 'object' ? data.ai : null;
  var aiCards = ai && ai.status === 'ok' && ai.cards && typeof ai.cards === 'object' ? ai.cards : null;
  var aiModel = ai && typeof ai.model === 'string' && ai.model ? ai.model : '本地模型';
  var aiCardText = function (block) {
    var card = aiCards && aiCards[AI_CARD_KEYS[block.key]];
    if (!card || typeof card.text !== 'string' || !card.text.trim()) return '';
    return card.text.trim();
  };
  var reviewMeta = aiCards
    ? '基于 ' + rounds.length + ' 回合 · ' + aiModel + ' 生成 · 未经人工复核'
    : '基于 ' + rounds.length + ' 回合 · 报告不含战术事件';
  var reviewQuote = aiCards
    ? '以下四段由本地模型依据本报告指标生成，未经人工复核，仅作复盘参考；不包含画面、站位与对手意图。'
    : '未采集战术事件、位置与完整对手信息，因此不生成具体回合评价或训练建议。';

  var review = '<div class="pf-review mx-5 mb-5 rounded-xl border border-white/5 bg-white/[0.02] p-5 lg:mx-6 lg:mb-6 lg:p-6">' +
    '<div class="flex flex-wrap items-start gap-4">' +
      '<span class="rv-ico rv-star flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-az/25 bg-az/10 text-az">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" class="h-5 w-5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.8 5.1.5-3.9 3.4 1.1 5L12 14.2 7.8 16.7l1.1-5L5 8.3l5.1-.5L12 3z"/><path d="M5 3v2M4 4h2M19 18v2M18 19h2"/></svg>' +
      '</span>' +
      '<div class="min-w-0 flex-1">' +
        '<div class="rv-head flex flex-wrap items-center gap-2 text-[10px] text-slate-500">' +
          '<span class="text-az-soft">复盘笔记</span><span class="h-1 w-1 rounded-full bg-white/15"></span>' +
          '<span>' + esc(reviewMeta) + '</span></div>' +
        '<p class="rv-quote mt-2 text-[13px] leading-6 text-slate-300">' + esc(reviewQuote) + '</p>' +
      '</div>' +
      '<span class="rv-chip chip">' + esc(meta.map || '地图未采集') + ' · ' + rounds.length + ' 回合</span>' +
    '</div>' +
    '<div class="mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">' +
      REVIEW_BLOCKS.map(function (block) {
        var text = aiCardText(block);
        return '<div class="rv-card rounded-xl border border-white/5 bg-white/[0.02] p-4">' +
          '<p class="text-[11px] font-medium" style="color:' + block.color + '">' + block.title + '</p>' +
          '<p class="mt-2 text-[12px] leading-[1.75] text-slate-400 break-words">' + (text ? esc(text) : '无对应数据') + '</p></div>';
      }).join('') + '</div></div>';

  /* 报告头部：沿用演示报告骨架（头像 / 姓名 / 速览 / 评级 / 评分环 / 地图位） */
  var headStats = [
    { v: soloFormat(b.kpr, 2), l: 'KPR · 每回合击杀' },
    { v: pct(data.groupE.kast), l: 'KAST（近似）' },
    { v: soloFormat(multi), l: '多杀回合' },
    { v: pct(survival), l: '存活率' }
  ].map(function (s, i) {
    return (i ? '<span class="h-7 w-px shrink-0 bg-white/5"></span>' : '') +
      '<div class="text-center"><p class="num text-[15px] leading-none text-white xl:text-[16px]" data-count-up>' + esc(s.v) + '</p>' +
      '<p class="mt-1.5 text-[8.5px] text-slate-500 xl:text-[9px]">' + esc(s.l) + '</p></div>';
  }).join('');

  var reportHead = '<div class="flex flex-wrap items-center justify-between gap-5 border-b border-white/5 p-5 lg:p-6">' +
    '<div class="min-w-0">' +
      '<div class="flex flex-wrap items-center gap-2">' +
        '<h4 class="text-[20px] font-semibold leading-none text-white break-all">' + esc(name) + '</h4>' +
        '<span class="rounded border px-1.5 py-0.5 text-[9px]" style="border-color:' + SOLO_AZ + '33;background:' + SOLO_AZ + '10;color:' + SOLO_AZ_SOFT + '">个人采集</span>' +
      '</div>' +
      '<p class="mt-2 text-[11px] text-slate-500">' + esc(meta.map || '地图未采集') +
        '<span class="mx-1.5 text-slate-700">/</span>' + rounds.length + ' 回合' +
        '<span class="mx-1.5 text-slate-700">/</span>' + esc(statusShort) + '</p>' +
    '</div>' +
    '<div class="hidden flex-1 items-center justify-around gap-3 px-2 lg:flex">' + headStats + '</div>' +
    '<div class="flex w-full flex-wrap items-center justify-end gap-4 sm:w-auto sm:gap-5">' +
      '<div class="text-right">' +
        '<p class="text-[9px] text-slate-500">赛场评级</p>' +
        '<p class="mt-1 text-2xl font-bold leading-none" style="color:' + gradeColor + '">' + esc(grade.letter || '—') + '</p>' +
      '</div>' +
      '<div class="h-14 w-px bg-white/5"></div>' +
      (pir.rating === null ? tile('Rating', '未采集') : ratingRing(pir.rating, SOLO_AZ)) +
      '<div class="hidden h-12 w-px bg-white/5 sm:block"></div>' +
      '<div class="mx-auto mt-1 w-full max-w-[180px] sm:mx-0 sm:mt-0 sm:w-[150px] sm:max-w-none xl:w-[180px]">' + mapSlotHTML(meta.map) + '</div>' +
    '</div>' +
  '</div>';

  var el = $('soloDetail');
  if (!el) return;
  el.innerHTML = '<div class="panel solo-bars">' +
    reportHead + ratingDetails +
    '<div class="grid gap-3 p-5 lg:p-6 xl:grid-cols-12">' +
      '<div class="pf-col min-w-0 space-y-3 xl:col-span-4">' + basic + economy + '</div>' +
      '<div class="pf-col min-w-0 space-y-3 xl:col-span-4">' + radar + weapons + '</div>' +
      '<div class="pf-col min-w-0 space-y-3 xl:col-span-4">' + sides + util + '</div>' +
    '</div>' + review + '</div>' + limitations;

  bindMapFallbacks(el);

  /* 与演示报告一致：切换动效 + 对位拉锯条 + 评语浮现 + 进度条生长 + 数字滚动 */
  el.classList.remove('page-enter', 'player-swap');
  void el.offsetWidth;
  el.classList.add('page-enter', 'player-swap');
  playCmpBars(el);
  playReviewReveal(el);
  playSoloBars(el);
  playSoloRadar(el);

  /* 顶部 chip 在首屏已被标记过，这里清掉标记让导入后的数字重新滚动 */
  ['soloKdaChip', 'soloRatingChip', 'soloScoreA', 'soloScoreB'].forEach(function (id) {
    var chip = $(id);
    if (chip) chip.removeAttribute('data-cu');
  });
  if (window.initNumberCounts) window.initNumberCounts(document);
}

/* ---------- 导入入口（由 render.js 的 applyDataset 调用） ---------- */
function applySoloReportFile(raw, filename) {
  var data = validateSoloReport(raw);
  SOLO_REPORT = { data: data, filename: typeof filename === 'string' ? filename : 'JSON' };
  return SOLO_REPORT;
}
