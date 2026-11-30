const $ = (id) => document.getElementById(id);

function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function num(value, fallback) {
  const n = Number(value);
  return isFinite(n) ? n : (fallback === undefined ? 0 : fallback);
}

/* ------------------------------------------------------------
   地图图片：按地图名取 maps/ 下的同名 png
------------------------------------------------------------ */
const MAP_ALIASES = {
  mirage: 'de_mirage', dust2: 'de_dust2', dust: 'de_dust', inferno: 'de_inferno', nuke: 'de_nuke',
  ancient: 'de_ancient', anubis: 'de_anubis', vertigo: 'de_vertigo', overpass: 'de_overpass',
  train: 'de_train', cache: 'de_cache', cbble: 'de_cbble', cobblestone: 'de_cbble',
  office: 'cs_office', italy: 'cs_italy', baggage: 'ar_baggage', shoots: 'ar_shoots'
};

function mapFileName(map) {
  const raw = String(map == null ? '' : map).trim();
  if (!raw) return '';
  if (/^(de|cs|ar)_[a-z0-9_]+$/i.test(raw)) return raw.toLowerCase();
  const key = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
  return MAP_ALIASES[key] || ('de_' + key);
}

/* 地图位：有地图名就铺图，图片缺失时自动退回占位样式 */
function mapSlotHTML(map) {
  const file = mapFileName(map);
  const label = String(map == null ? '' : map).trim();
  if (!file) {
    return '<div class="map-slot">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" class="h-5 w-5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>' +
      '<p>地图图片位</p></div>';
  }
  return '<div class="map-slot has-image">' +
    '<img src="maps/' + file + '.png" alt="' + esc(label || file) + '" draggable="false">' +
    '<span class="map-slot-tag">' + esc(label || file) + '</span>' +
  '</div>';
}

function bindMapFallbacks(root) {
  const scope = root || document;
  scope.querySelectorAll('.map-slot.has-image img').forEach(function (img) {
    img.addEventListener('error', function () {
      const slot = img.parentNode;
      if (!slot) return;
      slot.classList.remove('has-image');
      img.remove();
      if (!slot.querySelector('p')) slot.insertAdjacentHTML('beforeend', '<p>地图图片位</p>');
    });
  });
}

/* 单色数据条 */
function bar(pct, color, height) {
  const h = height || 'h-1.5';
  const w = Math.max(0, Math.min(100, pct));
  return '<div class="w-full overflow-hidden rounded-full bg-white/5 ' + h + '">' +
    '<div class="bar-fill h-full rounded-full" style="width:' + w + '%;background:' + color + '"></div>' +
  '</div>';
}

/* 双队拉锯对比行 */
function cmpRow(label, a, b, max, unit, decimals) {
  const u = unit || '';
  const dec = (decimals === undefined) ? 1 : decimals;
  const pa = Math.max(0, Math.min(100, a / max * 100));
  const pb = Math.max(0, Math.min(100, b / max * 100));
  return '<div class="-mx-2 rounded-md px-2 py-1 transition-colors hover:bg-white/[0.02]">' +
    '<div class="mb-1.5 flex items-center justify-between text-[11px]">' +
      '<span class="num text-az" data-count-up>' + a.toFixed(dec) + u + '</span>' +
      '<span class="text-[10px] text-slate-500">' + label + '</span>' +
      '<span class="num text-cr" data-count-up>' + b.toFixed(dec) + u + '</span>' +
    '</div>' +
    '<div class="flex h-1.5 gap-1.5">' +
      '<div class="flex flex-1 justify-end rounded-full bg-white/5">' +
        '<div class="cmp-fill cmp-fill-left h-full rounded-full bg-az" style="--glow:rgba(59,130,246,.42);width:' + pa + '%"></div>' +
      '</div>' +
      '<div class="flex flex-1 rounded-full bg-white/5">' +
        '<div class="cmp-fill cmp-fill-right h-full rounded-full bg-cr" style="--glow:rgba(255,59,78,.42);width:' + pb + '%"></div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

/* 评分环 */
function ratingRing(rating, color) {
  const R = 42;
  const C = 2 * Math.PI * R;
  const pct = Math.max(0.04, Math.min(1, rating / 2));
  const offset = C * (1 - pct);
  return '<svg viewBox="0 0 104 104" class="h-[104px] w-[104px]" role="img" aria-label="赛后评分 ' + rating.toFixed(2) + '">' +
    '<circle cx="52" cy="52" r="42" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="7"></circle>' +
    '<circle class="ring-progress" cx="52" cy="52" r="42" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round" ' +
      'stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '" transform="rotate(-90 52 52)" ' +
      'style="--circ:' + C.toFixed(1) + 'px;--off:' + offset.toFixed(1) + 'px"></circle>' +
    '<text x="52" y="50" text-anchor="middle" fill="#F8FAFC" font-size="26" font-family="Rajdhani, Inter, sans-serif" font-weight="600" data-count-up>' + rating.toFixed(2) + '</text>' +
    '<text x="52" y="67" text-anchor="middle" fill="#64748B" font-size="9" letter-spacing="1">RATING</text>' +
  '</svg>';
}

/* 能力雷达图 */
function radarSVG(values, color) {
  const cx = 110, cy = 96, R = 62, n = 5;
  const labels = ['枪法', '意识', '道具', '残局', '协同'];
  const angle = (i) => -Math.PI / 2 + i * 2 * Math.PI / n;
  const pt = (i, ratio) => [cx + Math.cos(angle(i)) * R * ratio, cy + Math.sin(angle(i)) * R * ratio];

  let grid = '';
  [0.25, 0.5, 0.75, 1].forEach(function (k) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = pt(i, k);
      pts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1));
    }
    grid += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="rgba(148,163,184,.14)" stroke-width="1"></polygon>';
  });

  let axes = '';
  let labelEls = '';
  for (let i = 0; i < n; i++) {
    const end = pt(i, 1);
    axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + end[0].toFixed(1) + '" y2="' + end[1].toFixed(1) + '" stroke="rgba(148,163,184,.12)" stroke-width="1"></line>';
    const lp = pt(i, 1.26);
    const anchor = Math.abs(lp[0] - cx) < 8 ? 'middle' : (lp[0] > cx ? 'start' : 'end');
    labelEls += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 3).toFixed(1) + '" text-anchor="' + anchor + '" fill="#64748B" font-size="10">' + labels[i] + '</text>';
  }

  const valuePts = [];
  const dots = [];
  values.forEach(function (v, i) {
    const p = pt(i, Math.max(6, v) / 100);
    valuePts.push(p[0].toFixed(1) + ',' + p[1].toFixed(1));
    dots.push('<circle class="radar-dot" style="--i:' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.6" fill="' + color + '"></circle>');
  });

  return '<svg viewBox="0 0 220 194" class="mx-auto w-full max-w-[236px]" role="img" aria-label="选手能力雷达图">' +
    grid + axes +
    '<polygon class="radar-shape" points="' + valuePts.join(' ') + '" fill="' + color + '" fill-opacity="0.16" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round"></polygon>' +
    dots + labelEls +
  '</svg>';
}

/* 由占比数组生成环形渐变 */
function donutGradient(shares, colors) {
  let acc = 0;
  const stops = shares.map(function (s, i) {
    const from = acc;
    acc += s;
    return colors[i] + ' ' + from.toFixed(2) + '% ' + acc.toFixed(2) + '%';
  });
  return 'conic-gradient(' + stops.join(',') + ')';
}

/* 对位拉锯条：进入视野后才播放「中心生长 + 逐渐发光」 */
function playCmpBars(root) {
  const scope = root || document;
  const bars = [].slice.call(scope.querySelectorAll('.cmp-fill:not(.play)'));
  if (!bars.length) return;
  const reduce = /[?&]motion=(off|0)(&|$)/.test(window.location.search) &&
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    bars.forEach(function (b) { b.classList.add('play'); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('play');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.35 });
  bars.forEach(function (b) { io.observe(b); });
}

/* 复盘评语：进入视野后分层浮现（tab 切换重建后重新触发） */
function playReviewReveal(root) {
  const scope = root || document;
  const review = scope.querySelector('.pf-review:not(.rv-in)');
  if (!review) return;
  const reduce = /[?&]motion=(off|0)(&|$)/.test(window.location.search) &&
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    review.classList.add('rv-in');
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('rv-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  io.observe(review);
}

/* ------------------------------------------------------------
   4. 团队模块渲染
------------------------------------------------------------ */
function renderRoundStrip() {
  const wrap = $('roundStrip');
  if (!wrap) return;
  wrap.innerHTML = ROUNDS.map(function (w, i) {
    const t = TEAMS[w];
    const pistol = (i === 0 || i === 15);
    return '<div class="round-cell h-2.5 flex-1 rounded-[3px] transition hover:opacity-100 ' + (pistol ? 'ring-1 ring-white/50' : '') + '" ' +
      'style="background:' + t.color + ';opacity:' + (w === 'A' ? '.92' : '.8') + ';--i:' + i + '" ' +
      'title="第 ' + (i + 1) + ' 回合 · ' + t.cn + ' 获胜' + (pistol ? '（手枪局）' : '') + '"></div>';
  }).join('');
}

function renderTeamBlocks() {
  /* 整体数据 */
  const A = TEAM_STATS.A, B = TEAM_STATS.B;
  const rows = [
    ['队伍 Rating', A.rating, B.rating, 2, '', 2],
    ['队伍 ADR', A.adr, B.adr, 100, '', 1],
    ['K / D', A.kd, B.kd, 2, '', 2],
    ['爆头率', A.hs, B.hs, 70, '%', 1],
    ['首杀数', A.fk, B.fk, 35, '', 0],
    ['残局取胜', A.clutch, B.clutch, 12, '', 0],
    ['道具有效率', A.utilEff, B.utilEff, 100, '%', 1]
  ];
  $('teamCompare').innerHTML = rows.map(function (r) {
    return cmpRow(r[0], r[1], r[2], r[3], r[4], r[5]);
  }).join('');

  /* 经济局（数据可来自 JSON） */
  const econA = TEAM_ECONOMY.A || [];
  const econB = TEAM_ECONOMY.B || [];
  const econ = econA.map(function (g, i) {
    const gb = econB[i] || { wins: 0, losses: 0 };
    return { name: g.name, rounds: g.rounds, a: [g.wins, g.losses], b: [gb.wins, gb.losses] };
  });
  $('economyGrid').innerHTML = econ.map(function (g) {
    const pa = g.rounds ? g.a[0] / g.rounds * 100 : 0;
    const pb = g.rounds ? g.b[0] / g.rounds * 100 : 0;
    return '<div class="rounded-lg border border-white/5 bg-white/[0.02] p-3 transition hover:border-white/10">' +
      '<div class="flex items-center justify-between text-[10px]">' +
        '<span class="text-slate-300">' + g.name + '</span>' +
        '<span class="text-slate-600">' + g.rounds + ' 回合</span>' +
      '</div>' +
      '<div class="mt-3 space-y-2.5">' +
        '<div>' +
          '<div class="mb-1 flex justify-between text-[10px]"><span class="text-slate-500">' + TEAMS.A.tag + '</span>' +
            '<span><span class="num text-az" data-count-up>' + pa.toFixed(1) + '%</span><span class="ml-1 text-[9px] text-slate-600">' + g.a[0] + 'W-' + g.a[1] + 'L</span></span>' +
          '</div>' + bar(pa, TEAMS.A.color, 'h-1') +
        '</div>' +
        '<div>' +
          '<div class="mb-1 flex justify-between text-[10px]"><span class="text-slate-500">' + TEAMS.B.tag + '</span>' +
            '<span><span class="num text-cr" data-count-up>' + pb.toFixed(1) + '%</span><span class="ml-1 text-[9px] text-slate-600">' + g.b[0] + 'W-' + g.b[1] + 'L</span></span>' +
          '</div>' + bar(pb, TEAMS.B.color, 'h-1') +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');

  /* 团队伤害占比 */
  const dmgColorsA = ['#3B82F6', '#60A5FA', '#2563EB', '#1D4ED8', '#1E40AF'];
  const dmgColorsB = ['#FF4D5E', '#F43F5E', '#E11D48', '#BE123C', '#881337'];
  const groupA = PLAYERS.filter(function (p) { return p.team === 'A'; });
  const groupB = PLAYERS.filter(function (p) { return p.team === 'B'; });

  function dmgBlock(teamKey, group, colors) {
    const t = TEAMS[teamKey];
    const st = TEAM_STATS[teamKey];
    const shares = group.map(function (p) { return p.share; });
    const donut = donutGradient(shares, colors);
    const legend = group.map(function (p, i) {
      const dmg = Math.round(st.damage * p.share / 100);
      return '<div class="group/dmg flex items-center gap-2 text-[10px]">' +
        '<span class="flex w-[54px] shrink-0 items-center gap-1.5 text-slate-400">' +
          '<span class="h-1.5 w-1.5 shrink-0 rounded-full" style="background:' + colors[i] + '"></span>' +
          '<span class="truncate">' + p.name + '</span>' +
        '</span>' +
        '<span class="h-[3px] min-w-[16px] flex-1 overflow-hidden rounded-full bg-white/[0.09]">' +
          '<span class="bar-fill block h-full rounded-full" style="width:' + Math.max(3, p.share).toFixed(1) + '%;background:' + colors[i] + '"></span>' +
        '</span>' +
        '<span class="num w-[34px] shrink-0 text-right text-slate-300" data-count-up>' + p.share.toFixed(1) + '%</span>' +
        '<span class="num w-[38px] shrink-0 text-right text-[9px] text-slate-500" data-count-up title="' + dmg.toLocaleString('en-US') + ' 伤害">' + dmg.toLocaleString('en-US') + '</span>' +
      '</div>';
    }).join('');
    return '<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5">' +
      '<div class="relative mx-auto h-[86px] w-[86px] shrink-0 rounded-full sm:mx-0" style="background:' + donut + '">' +
        '<div class="absolute inset-[11px] flex flex-col items-center justify-center rounded-full bg-[#0A0C12]">' +
          '<span class="num text-[13px] leading-none text-white" data-count-up>' + (st.damage / 1000).toFixed(1) + 'k</span>' +
          '<span class="mt-0.5 text-[8px] text-slate-500">' + t.tag + ' 总伤害</span>' +
        '</div>' +
      '</div>' +
      '<div class="min-w-0 flex-1 space-y-1">' + legend + '</div>' +
    '</div>';
  }

  $('teamDamage').innerHTML =
    dmgBlock('A', groupA, dmgColorsA) +
    '<div class="h-px bg-white/5"></div>' +
    dmgBlock('B', groupB, dmgColorsB);

  /* 团队道具（合计数量可来自 JSON） */
  const utilNames = ['闪光弹', '烟雾弹', '燃烧弹', '高爆雷'];
  const utils = utilNames.map(function (label, i) {
    return { label: label, a: TEAM_UTILITY.A[i] || 0, b: TEAM_UTILITY.B[i] || 0 };
  });
  $('teamUtility').innerHTML = utils.map(function (u) {
    const max = Math.max(u.a, u.b, 1);
    return '<div class="-mx-2 rounded-md px-2 py-1 transition-colors hover:bg-white/[0.02]">' +
      '<div class="mb-1 flex items-center justify-between text-[10px]">' +
        '<span class="text-slate-400">' + u.label + '</span>' +
        '<span><span class="num text-az" data-count-up>' + u.a + '</span><span class="mx-1 text-slate-600">/</span><span class="num text-cr" data-count-up>' + u.b + '</span></span>' +
      '</div>' +
      '<div class="flex h-1 gap-1">' +
        '<div class="flex flex-1 justify-end rounded-full bg-white/5"><div class="cmp-fill cmp-fill-left h-full rounded-full" style="--glow:' + TEAMS.A.color + '66;width:' + (u.a / max * 100) + '%;background:' + TEAMS.A.color + '"></div></div>' +
        '<div class="flex flex-1 rounded-full bg-white/5"><div class="cmp-fill cmp-fill-right h-full rounded-full" style="--glow:' + TEAMS.B.color + '66;width:' + (u.b / max * 100) + '%;background:' + TEAMS.B.color + '"></div></div>' +
      '</div>' +
    '</div>';
  }).join('');

  /* 经济 / 道具脚注 */
  const roundsCount = ROUNDS.length || 1;
  setText('econSpendA', '$' + Math.round(TEAM_STATS.A.spend).toLocaleString('en-US'));
  setText('econSpendB', '$' + Math.round(TEAM_STATS.B.spend).toLocaleString('en-US'));
  setText('econEquipA', '$' + Math.round(TEAM_STATS.A.equip).toLocaleString('en-US'));
  setText('econEquipB', '$' + Math.round(TEAM_STATS.B.equip).toLocaleString('en-US'));
  setText('econTotalChip', '共 ' + roundsCount + ' 回合');
  setText('utilEffA', TEAM_STATS.A.utilEff.toFixed(1) + '%');
  setText('utilEffB', TEAM_STATS.B.utilEff.toFixed(1) + '%');
  const utilTotalA = TEAM_UTILITY.A.reduce(function (a, b) { return a + b; }, 0);
  const utilTotalB = TEAM_UTILITY.B.reduce(function (a, b) { return a + b; }, 0);
  setText('utilPerRound', '每回合 ' + (utilTotalA / roundsCount).toFixed(1) + ' / ' + (utilTotalB / roundsCount).toFixed(1) + ' 颗');

  renderWinRate();
  renderSummaries();
  playCmpBars($('teamCompare'));
  playCmpBars($('teamUtility'));
}

/* ------------------------------------------------------------
   4.5 对局头图 / 胜率 / 队伍评语
------------------------------------------------------------ */
function styleTeamLogo(el, team) {
  if (!el) return;
  el.style.borderColor = team.color + '4D';
  el.style.background = 'linear-gradient(135deg,' + team.color + '33,' + team.color + '0A)';
  el.style.color = team.soft;

}

function styleTeamBadge(el, isWinner, team) {
  if (!el) return;
  el.textContent = isWinner ? '胜者' : '惜败';
  el.style.borderColor = isWinner ? team.color + '66' : 'rgba(255,255,255,.1)';
  el.style.background = isWinner ? team.color + '1A' : 'rgba(255,255,255,.05)';
  el.style.color = isWinner ? team.soft : '#94A3B8';
}

function renderMatchMeta() {
  const total = ROUNDS.length || 1;
  const winsA = ROUNDS.filter(function (w) { return w === 'A'; }).length;
  const winsB = total - winsA;
  const halfRounds = Math.min(Math.max(1, parseInt(MATCH.halfRounds, 10) || Math.ceil(total / 2)), total);
  const a1 = ROUNDS.slice(0, halfRounds).filter(function (w) { return w === 'A'; }).length;
  const b1 = halfRounds - a1;
  const a2 = winsA - a1;
  const b2 = winsB - b1;
  const mvp = PLAYERS.filter(function (p) { return p.id === MATCH.mvp; })[0] ||
    PLAYERS.slice().sort(function (a, b) { return b.rating - a.rating; })[0];

  setText('matchEvent', MATCH.event);
  setText('matchStage', MATCH.stage);
  setText('matchMap', MATCH.map);
  setText('matchMapCode', String(MATCH.map || 'MG').replace(/^de_/i, '').slice(0, 2).toUpperCase());
  setText('matchDuration', MATCH.duration);
  setText('matchRounds', total);
  setText('matchKills', PLAYERS.reduce(function (s, p) { return s + num(p.k); }, 0));
  setText('matchDamage', (num(TEAM_STATS.A.damage) + num(TEAM_STATS.B.damage)).toLocaleString('en-US'));

  ['A', 'B'].forEach(function (k) {
    const t = TEAMS[k];
    const upper = k;
    setText('team' + upper + 'En', t.en);
    setText('team' + upper + 'Cn', t.cn);
    setText('team' + upper + 'Side', t.side || '');
    setText('team' + upper + 'Logo', t.tag);
  });
  styleTeamLogo($('teamALogo'), TEAMS.A);
  styleTeamLogo($('teamBLogo'), TEAMS.B);
  styleTeamBadge($('teamABadge'), winsA >= winsB, TEAMS.A);
  styleTeamBadge($('teamBBadge'), winsB > winsA, TEAMS.B);

  setText('scoreA', winsA);
  setText('scoreB', winsB);
  if ($('scoreA')) $('scoreA').style.color = winsA >= winsB ? '#F8FAFC' : '#94A3B8';
  if ($('scoreB')) $('scoreB').style.color = winsB > winsA ? '#F8FAFC' : '#94A3B8';

  setText('halfText', '上半场 ' + a1 + ':' + b1 + ' · 下半场 ' + a2 + ':' + b2);
  setText('roundTotalLabel', total);
  setText('roundTeamA', TEAMS.A.cn);
  setText('roundTeamB', TEAMS.B.cn);
  setText('teamDataRange', '数据范围：全部 ' + total + ' 回合 · 双方各 5 人');
  setText('halfLabelA', '上半场 · ' + TEAMS.A.tag + ' ' + a1 + ' : ' + b1 + ' ' + TEAMS.B.tag);
  setText('halfLabelB', '下半场 · ' + TEAMS.A.tag + ' ' + a2 + ' : ' + b2 + ' ' + TEAMS.B.tag);

  if (mvp) {
    setText('mvpName', mvp.name);
    setText('mvpRating', num(mvp.rating).toFixed(2));
    setText('soloName', mvp.name);
    setText('soloSubtitle', '本页只分析一位选手：把 ' + mvp.cn + ' ' + mvp.name + ' 的 ' + total + ' 回合拆到每一次首杀、空枪与残局。');
    setText('soloKdaChip', mvp.k + ' / ' + mvp.d + ' / ' + mvp.a);
    setText('soloRatingChip', 'Rating ' + num(mvp.rating).toFixed(2));
    setText('soloLinkLabel', '单人深度报告 · ' + mvp.name);
  }

  setText('soloScoreA', winsA);
  setText('soloScoreB', winsB);
  if ($('soloScoreA')) $('soloScoreA').style.color = winsA >= winsB ? '#F8FAFC' : '#94A3B8';
  if ($('soloScoreB')) $('soloScoreB').style.color = winsB > winsA ? '#F8FAFC' : '#94A3B8';
  const soloCtx = $('soloContextText');
  if (soloCtx) {
    soloCtx.innerHTML = TEAMS.A.cn + ' ' + (winsA >= winsB ? '胜' : '负') +
      ' <span class="mx-1.5 text-slate-700">·</span> 上半 ' + a1 + ':' + b1 +
      ' <span class="mx-1 text-slate-700">·</span> 下半 ' + a2 + ':' + b2;
  }
}

function renderWinRate() {
  const total = ROUNDS.length || 1;
  const winsA = ROUNDS.filter(function (w) { return w === 'A'; }).length;
  const winsB = total - winsA;
  const pctA = winsA / total * 100;
  const pctB = 100 - pctA;

  setText('winScore', winsA + ':' + winsB);
  setText('winRoundsLabel', '按 ' + total + ' 个回合统计');
  setText('winPctA', pctA.toFixed(1) + '%');
  setText('winPctB', pctB.toFixed(1) + '%');
  setText('winWLA', winsA + 'W-' + winsB + 'L');
  setText('winWLB', winsB + 'W-' + winsA + 'L');
  setText('winNameA', TEAMS.A.cn);
  setText('winNameB', TEAMS.B.cn);

  const donut = $('winDonut');
  if (donut) {
    donut.style.background = 'conic-gradient(' + TEAMS.A.color + ' 0 ' + pctA.toFixed(1) + '%, ' +
      TEAMS.B.color + ' ' + pctA.toFixed(1) + '% 100%)';
  }
  const insight = $('winInsight');
  if (insight) {
    insight.innerHTML = '胜负差 <span class="text-slate-300">' + Math.abs(winsA - winsB) +
      '</span> 个回合，比赛的实际分水岭在<span class="text-slate-300">长枪局执行率</span>与<span class="text-slate-300">残局处理</span>。';
  }
}

function autoSummary(teamKey) {
  const s = TEAM_STATS[teamKey];
  const group = PLAYERS.filter(function (p) { return p.team === teamKey; })
    .slice().sort(function (a, b) { return b.rating - a.rating; });
  const top1 = group[0], top2 = group[1];
  return [
    '队伍 Rating ' + s.rating.toFixed(2) + '，团队 ADR ' + s.adr.toFixed(1) +
      '，首杀 ' + s.fk + ' 次、残局 ' + s.clutch + ' 次。',
    (top1 ? top1.name + '（' + top1.rating.toFixed(2) + '）' : '') +
      (top2 ? ' 与 ' + top2.name + '（' + top2.rating.toFixed(2) + '）' : '') + '构成队伍主要火力点。',
    '该段评语由导入数据自动生成，可在 JSON 的 teamSummaries.' + teamKey + ' 中自定义。'
  ];
}

function renderSummaries() {
  ['A', 'B'].forEach(function (k) {
    const ul = $('summary' + k);
    if (!ul) return;
    const list = (TEAM_SUMMARIES[k] && TEAM_SUMMARIES[k].length) ? TEAM_SUMMARIES[k] : autoSummary(k);
    ul.innerHTML = list.slice(0, 6).map(function (text) {
      return '<li class="flex gap-2"><span class="sum-dot mt-2 h-1 w-1 shrink-0 rounded-full bg-' +
        (k === 'A' ? 'az' : 'cr') + '/60"></span>' + esc(text) + '</li>';
    }).join('');
  });
  setText('summaryNameA', TEAMS.A.cn);
  setText('summaryNameB', TEAMS.B.cn);

  const winsA = ROUNDS.filter(function (w) { return w === 'A'; }).length;
  setText('summaryBadgeA', winsA >= ROUNDS.length - winsA ? '胜者' : '惜败');
  setText('summaryBadgeB', winsA < ROUNDS.length - winsA ? '胜者' : '惜败');
}

/* ------------------------------------------------------------
   5. 选手切换栏
------------------------------------------------------------ */
let currentPlayer = 'frost';

function renderTabs() {
  ['A', 'B'].forEach(function (teamKey) {
    const wrap = $('tabs-' + teamKey);
    if (!wrap) return;
    const t = TEAMS[teamKey];
    wrap.innerHTML = PLAYERS.filter(function (p) { return p.team === teamKey; }).map(function (p) {
      return '<button type="button" class="player-tab group flex flex-col items-center rounded-xl border px-1 py-2.5 sm:py-3" ' +
        'role="tab" aria-selected="' + (p.id === currentPlayer) + '" ' +
        'data-player="' + p.id + '" aria-label="查看 ' + p.cn + ' ' + p.name + ' 的赛后分析">' +
        '<span class="flex h-9 w-9 items-center justify-center rounded-lg border text-[13px] font-semibold sm:h-10 sm:w-10" ' +
          'style="border-color:' + t.color + '44;background:linear-gradient(145deg,' + t.color + '26,' + t.color + '08);color:' + t.soft + '">' + p.name.charAt(0) + '</span>' +
        '<span data-name class="mt-1.5 text-[10.5px] font-medium leading-none text-slate-300">' + p.name + '</span>' +
        '<span class="mt-1 hidden text-[9px] leading-none text-slate-600 sm:block">' + p.roleCn + '</span>' +
        '<span class="num mt-1.5 text-[11px] leading-none" style="color:' + t.color + '">' + p.rating.toFixed(2) + '</span>' +
      '</button>';
    }).join('');
  });

  document.querySelectorAll('[data-player]').forEach(function (btn) {
    btn.addEventListener('click', function () { selectPlayer(btn.dataset.player); });
  });

  updateTabStyles();
}

function updateTabStyles() {
  document.querySelectorAll('[data-player]').forEach(function (btn) {
    const p = PLAYERS.filter(function (x) { return x.id === btn.dataset.player; })[0];
    const t = TEAMS[p.team];
    const active = (p.id === currentPlayer);
    btn.style.borderColor = active ? t.color + '80' : 'rgba(255,255,255,.07)';
    btn.style.background = active ? t.color + '14' : 'rgba(255,255,255,.02)';
    btn.style.boxShadow = '';
    btn.style.setProperty('--tab-glow', t.color + '55');
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    const nameEl = btn.querySelector('[data-name]');
    if (nameEl) nameEl.style.color = active ? '#F8FAFC' : '#CBD5E1';
  });
}

function selectPlayer(id) {
  if (id === currentPlayer) return;
  currentPlayer = id;
  updateTabStyles();
  renderPlayer(id);
}

/* ------------------------------------------------------------
   6. 个人报告渲染（每位选手的独立卡片）
------------------------------------------------------------ */
function renderPlayer(id, targetId) {
  const p = PLAYERS.filter(function (x) { return x.id === id; })[0];
  if (!p) return;
  const t = TEAMS[p.team];
  const opp = PLAYERS.filter(function (x) { return x.id === p.vs; })[0];
  const oppTeam = TEAMS[opp.team];
  const gc = GRADE_COLOR[p.grade] || '#94A3B8';
  const kd = (p.k / p.d).toFixed(2);
  const roundCount = 29;
  const teamTotal = TEAM_STATS[p.team].damage;

  /* 对位数据 */
  const duelRows = [
    { label: 'Rating', a: p.rating, b: opp.rating, max: 2, dec: 2, unit: '' },
    { label: 'ADR', a: p.adr, b: opp.adr, max: 100, dec: 1, unit: '' },
    { label: 'K / D', a: p.k / p.d, b: opp.k / opp.d, max: 2, dec: 2, unit: '' },
    { label: '爆头率', a: p.hs, b: opp.hs, max: 70, dec: 0, unit: '%' },
    { label: '首杀', a: p.fk, b: opp.fk, max: 12, dec: 0, unit: '' }
  ];
  const leadCount = duelRows.filter(function (r) { return r.a > r.b; }).length;

  /* 伤害构成 */
  const compRows = [
    { label: '步枪', value: p.comp.rifle, color: '#3B82F6' },
    { label: '狙击枪', value: p.comp.awp, color: '#1D4ED8' },
    { label: '手枪', value: p.comp.pistol, color: '#818CF8' },
    { label: '道具', value: p.comp.util, color: '#FF3B4E' },
    { label: '穿透', value: p.comp.wall, color: '#64748B' }
  ];
  const compBar = compRows.filter(function (c) { return c.value > 0; }).map(function (c, i) {
    return '<div class="dmg-seg h-full" style="--i:' + i + ';width:' + c.value + '%;background:' + c.color + '" title="' + c.label + ' ' + c.value + '%"></div>';
  }).join('');
  const compLegend = compRows.filter(function (c) { return c.value > 0; }).map(function (c) {
    return '<div class="flex items-center justify-between gap-2">' +
      '<span class="flex items-center gap-1.5 text-[10px] text-slate-400">' +
        '<span class="h-1.5 w-1.5 rounded-full" style="background:' + c.color + '"></span>' + c.label +
      '</span>' +
      '<span class="num text-[10px] text-slate-300" data-count-up>' + c.value + '%</span>' +
    '</div>';
  }).join('');

  /* 道具 */
  const utilRows = [
    { label: '闪光弹', v: p.util.flash },
    { label: '烟雾弹', v: p.util.smoke },
    { label: '燃烧弹', v: p.util.molotov },
    { label: '高爆雷', v: p.util.he }
  ];
  const utilMax = Math.max.apply(null, utilRows.map(function (u) { return u.v; }));

  /* 六项关键数据 */
  const statTiles = [
    { label: '爆头率', value: p.hs, unit: '%' },
    { label: 'ADR', value: p.adr.toFixed(1), unit: '' },
    { label: 'KAST', value: p.kast.toFixed(1), unit: '%' },
    { label: '首杀', value: p.fk, unit: '' },
    { label: '残局', value: p.clutch, unit: '' },
    { label: '存活率', value: p.money.survive, unit: '%' }
  ].map(function (s) {
    return '<div class="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5 transition hover:border-white/10">' +
      '<p class="text-[9.5px] text-slate-500">' + s.label + '</p>' +
      '<p class="num mt-1 text-[17px] leading-none text-white" data-count-up>' + s.value + '<span class="ml-0.5 text-[9px] text-slate-500">' + s.unit + '</span></p>' +
    '</div>';
  }).join('');

  /* 复盘评语四段 */
  const aiHTML = REVIEW_BLOCKS.map(function (b) {
    return '<div class="rv-card rounded-xl border border-white/5 bg-white/[0.02] p-4">' +
      '<div class="flex items-center gap-2">' +
        '<span class="flex h-6 w-6 items-center justify-center rounded-md border" style="border-color:' + b.color + '33;background:' + b.color + '12;color:' + b.color + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-3.5 w-3.5" stroke-linecap="round" stroke-linejoin="round">' + b.icon + '</svg>' +
        '</span>' +
        '<p class="text-[11px] font-medium" style="color:' + b.color + '">' + b.title + '</p>' +
      '</div>' +
      '<p class="mt-2.5 text-[12px] leading-[1.75] text-slate-400">' + p.ai[b.key] + '</p>' +
    '</div>';
  }).join('');

  /* 头部速览数据（所有选手卡片） */
  const headerStats =
    '<div class="hidden flex-1 items-center justify-around gap-3 px-2 lg:flex">' +
      [
        { v: p.adr.toFixed(1), l: 'ADR' },
        { v: p.kast + '%', l: 'KAST' },
        { v: p.fk, l: '首杀' },
        { v: p.clutch, l: '残局', wide: true }
      ].map(function (s, i) {
        const wide = s.wide ? 'hidden xl:block' : '';
        return (i ? '<span class="h-7 w-px shrink-0 bg-white/5 ' + wide + '"></span>' : '') +
          '<div class="text-center ' + wide + '">' +
            '<p class="num text-[15px] leading-none text-white xl:text-[16px]" data-count-up>' + s.v + '</p>' +
            '<p class="mt-1.5 text-[8.5px] text-slate-500 xl:text-[9px]">' + s.l + '</p>' +
          '</div>';
      }).join('') +
    '</div>';

  /* 地图图片（仅个人分析页的单人报告）：按 MATCH.map 取 maps/ 下的图片 */
  const mapBlock = (targetId === 'soloDetail')
    ? '<div class="hidden h-12 w-px bg-white/5 sm:block"></div>' +
      '<div class="mx-auto mt-1 w-full max-w-[180px] sm:mx-0 sm:mt-0 sm:w-[150px] sm:max-w-none xl:w-[180px]">' +
        mapSlotHTML(MATCH.map) +
      '</div>'
    : '';

  const html =
    '<div class="panel">' +
      /* 卡片头部 */
      '<div class="flex flex-wrap items-center justify-between gap-5 border-b border-white/5 p-5 lg:p-6">' +
        '<div class="flex items-center gap-4">' +
          '<div class="relative flex h-16 w-16 items-center justify-center rounded-xl border text-2xl font-semibold" ' +
            'style="border-color:' + t.color + '44;background:linear-gradient(145deg,' + t.color + '26,' + t.color + '06);color:' + t.soft + '">' +
            p.name.charAt(0) +
            '<span class="absolute -bottom-2 -right-2 rounded-md border px-1.5 py-0.5 text-[8px] font-medium" ' +
              'style="border-color:' + t.color + '55;background:#0C0E14;color:' + t.color + '">' + t.tag + '</span>' +
          '</div>' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<h4 class="text-[20px] font-semibold leading-none text-white">' + p.cn +
                '<span class="ml-2 text-[13px] font-normal text-slate-400">' + p.name + '</span>' +
              '</h4>' +
              '<span class="rounded border px-1.5 py-0.5 text-[9px]" style="border-color:' + t.color + '33;background:' + t.color + '10;color:' + t.color + '">' + p.badge + '</span>' +
            '</div>' +
            '<p class="mt-2 text-[11px] text-slate-500">' + t.cn + ' · ' + p.roleCn +
              '<span class="mx-1.5 text-slate-700">/</span>' + p.role +
              '<span class="mx-1.5 text-slate-700">/</span>队内第 ' + p.rank + ' 位' +
            '</p>' +
          '</div>' +
        '</div>' +
        headerStats +
        '<div class="flex w-full flex-wrap items-center justify-end gap-4 sm:w-auto sm:gap-5">' +
          '<div class="text-right">' +
            '<p class="text-[9px] text-slate-500">赛场评级</p>' +
            '<p class="mt-1 text-2xl font-bold leading-none" style="color:' + gc + '">' + p.grade + '</p>' +
          '</div>' +
          '<div class="h-14 w-px bg-white/5"></div>' +
          ratingRing(p.rating, t.color) +
          mapBlock +
        '</div>' +
      '</div>' +

      /* 卡片主体 */
      '<div class="grid gap-3 p-5 lg:p-6 xl:grid-cols-12">' +

        /* 左列 */
        '<div class="pf-col space-y-3 xl:col-span-4">' +
          '<div class="panel-soft p-4">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] uppercase tracking-wider text-slate-500">本场基础数据</p>' +
              '<span class="num text-[10px] text-slate-600">' + roundCount + ' ROUNDS</span>' +
            '</div>' +
            '<div class="mt-3 grid grid-cols-4 divide-x divide-white/5 rounded-lg border border-white/5 bg-white/[0.02] py-2.5 text-center">' +
              '<div><p class="num text-[17px] leading-none text-white" data-count-up>' + p.k + '</p><p class="mt-1 text-[9px] text-slate-500">击杀</p></div>' +
              '<div><p class="num text-[17px] leading-none text-white" data-count-up>' + p.d + '</p><p class="mt-1 text-[9px] text-slate-500">死亡</p></div>' +
              '<div><p class="num text-[17px] leading-none text-white" data-count-up>' + p.a + '</p><p class="mt-1 text-[9px] text-slate-500">助攻</p></div>' +
              '<div><p class="num text-[17px] leading-none" style="color:' + gc + '" data-count-up>' + kd + '</p><p class="mt-1 text-[9px] text-slate-500">K / D</p></div>' +
            '</div>' +
            '<div class="mt-2.5 grid grid-cols-3 gap-2">' + statTiles + '</div>' +
            '<div class="mt-4">' +
              '<div class="flex items-center justify-between text-[10px]">' +
                '<span class="text-slate-500">团队伤害占比</span>' +
                '<span class="num" style="color:' + t.color + '" data-count-up>' + p.share.toFixed(1) + '%</span>' +
              '</div>' +
              '<div class="mt-1.5">' + bar(p.share, t.color, 'h-1.5') + '</div>' +
              '<p class="mt-1.5 text-[9px] text-slate-600">全队 ' + teamTotal.toLocaleString('en-US') + ' 点伤害中贡献 ' + Math.round(teamTotal * p.share / 100).toLocaleString('en-US') + ' 点</p>' +
            '</div>' +
          '</div>' +

          '<div class="panel-soft p-4">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] uppercase tracking-wider text-slate-500">经济数据</p>' +
              '<span class="chip">29 回合</span>' +
            '</div>' +
            '<div class="mt-3.5 space-y-3">' +
              '<div>' +
                '<div class="flex items-baseline justify-between"><span class="text-[10px] text-slate-500">每回合平均花费</span><span class="num text-[13px] text-slate-200" data-count-up>$' + p.money.spend.toLocaleString('en-US') + '</span></div>' +
                '<div class="mt-1.5">' + bar(p.money.spend / 6000 * 100, '#3B82F6', 'h-1') + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="flex items-baseline justify-between"><span class="text-[10px] text-slate-500">平均装备价值</span><span class="num text-[13px] text-slate-200" data-count-up>$' + p.money.equip.toLocaleString('en-US') + '</span></div>' +
                '<div class="mt-1.5">' + bar(p.money.equip / 6500 * 100, '#818CF8', 'h-1') + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="flex items-baseline justify-between"><span class="text-[10px] text-slate-500">存活率</span><span class="num text-[13px] text-slate-200" data-count-up>' + p.money.survive + '%</span></div>' +
                '<div class="mt-1.5">' + bar(p.money.survive / 60 * 100, '#60A5FA', 'h-1') + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* 中列 */
        '<div class="pf-col space-y-3 xl:col-span-4">' +
          '<div class="panel-soft p-4">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] uppercase tracking-wider text-slate-500">能力雷达</p>' +
              '<span class="text-[9px] text-slate-600">0–100 标准化</span>' +
            '</div>' +
            radarSVG(p.radar, t.color) +
            '<div class="mt-1 grid grid-cols-5 gap-1 text-center">' +
              p.radar.map(function (v, i) {
                return '<div><p class="num text-[12px]" style="color:' + t.color + '" data-count-up>' + v + '</p><p class="mt-0.5 text-[8px] text-slate-600">' + ['枪法','意识','道具','残局','协同'][i] + '</p></div>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="panel-soft p-4">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] uppercase tracking-wider text-slate-500">伤害构成</p>' +
              '<span class="num text-[10px]" style="color:' + t.color + '" data-count-up>' + p.adr.toFixed(1) + ' ADR</span>' +
            '</div>' +
            '<div class="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-white/5">' + compBar + '</div>' +
            '<div class="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">' + compLegend + '</div>' +
          '</div>' +
        '</div>' +

        /* 右列 */
        '<div class="pf-col space-y-3 xl:col-span-4">' +
          '<div class="panel-soft p-4">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] uppercase tracking-wider text-slate-500">对位对比</p>' +
              '<span class="text-[10px] text-slate-600">' + opp.name + ' · ' + opp.roleCn + '</span>' +
            '</div>' +
            '<div class="mt-3 space-y-2.5">' +
              duelRows.map(function (r) {
                const pa = Math.min(100, r.a / r.max * 100);
                const pb = Math.min(100, r.b / r.max * 100);
                return '<div class="-mx-2 rounded-md px-2 py-1 transition-colors hover:bg-white/[0.02]">' +
                  '<div class="mb-1 flex items-center justify-between text-[10px]">' +
                    '<span class="num" style="color:' + (r.a >= r.b ? t.soft : '#64748B') + '" data-count-up>' + r.a.toFixed(r.dec) + r.unit + '</span>' +
                    '<span class="text-slate-500">' + r.label + '</span>' +
                    '<span class="num" style="color:' + (r.b > r.a ? oppTeam.soft : '#64748B') + '" data-count-up>' + r.b.toFixed(r.dec) + r.unit + '</span>' +
                  '</div>' +
                  '<div class="flex h-1 gap-1">' +
                    '<div class="flex flex-1 justify-end rounded-full bg-white/5"><div class="cmp-fill cmp-fill-left h-full rounded-full" style="--glow:' + t.color + '66;width:' + pa + '%;background:' + t.color + '"></div></div>' +
                    '<div class="flex flex-1 rounded-full bg-white/5"><div class="cmp-fill cmp-fill-right h-full rounded-full" style="--glow:' + oppTeam.color + '66;width:' + pb + '%;background:' + oppTeam.color + '"></div></div>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
            '<div class="mt-3 rounded-lg border border-white/5 bg-white/[0.02] p-2.5">' +
              '<p class="text-[10px] leading-5 text-slate-500"><span class="mr-1 text-' + (leadCount >= 3 ? 'az' : 'cr') + '">对位 ' + leadCount + ' : ' + (5 - leadCount) + '</span>' + p.duelNote + '</p>' +
            '</div>' +
          '</div>' +

          '<div class="panel-soft p-4">' +
            '<div class="flex items-center justify-between">' +
              '<p class="text-[10px] uppercase tracking-wider text-slate-500">道具使用</p>' +
              '<span class="num text-[10px] text-slate-500" data-count-up>' + (p.util.flash + p.util.smoke + p.util.molotov + p.util.he) + ' 颗</span>' +
            '</div>' +
            '<div class="mt-3 grid grid-cols-2 gap-2">' +
              utilRows.map(function (u) {
                return '<div class="rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-2">' +
                  '<div class="flex items-baseline justify-between">' +
                    '<span class="text-[9px] text-slate-500">' + u.label + '</span>' +
                    '<span class="num text-[13px] text-slate-200" data-count-up>' + u.v + '</span>' +
                  '</div>' +
                  '<div class="mt-1.5">' + bar(u.v / utilMax * 100, t.color, 'h-1') + '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
            '<div class="mt-3 flex items-center justify-between text-[9px]">' +
              '<span class="text-slate-500">有效道具率</span>' +
              '<span class="num text-[12px]" style="color:' + t.color + '" data-count-up>' + p.util.eff + '%</span>' +
            '</div>' +
            '<div class="mt-1.5">' + bar(p.util.eff, t.color, 'h-1') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 复盘评语 */
      '<div class="pf-review mx-5 mb-5 rounded-xl border border-white/5 bg-white/[0.02] p-5 lg:mx-6 lg:mb-6 lg:p-6">' +
        '<div class="flex flex-wrap items-start gap-4">' +
          '<span class="rv-ico rv-star flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-az/25 bg-az/10 text-az">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" class="h-5 w-5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.8 5.1.5-3.9 3.4 1.1 5L12 14.2 7.8 16.7l1.1-5L5 8.3l5.1-.5L12 3z"/><path d="M5 3v2M4 4h2M19 18v2M18 19h2"/></svg>' +
          '</span>' +
          '<div class="min-w-0 flex-1">' +
            '<div class="rv-head flex flex-wrap items-center gap-2 text-[10px] text-slate-500">' +
              '<span class="text-az-soft">复盘笔记</span><span class="h-1 w-1 rounded-full bg-white/15"></span>' +
              '<span>基于 ' + ROUNDS.length + ' 回合 · 10 项指标</span>' +
            '</div>' +
            '<p class="rv-quote mt-2 text-[15px] leading-7 text-slate-100">「' + p.ai.quote + '」</p>' +
          '</div>' +
          '<span class="rv-chip chip">' + t.cn + ' · ' + p.roleCn + '</span>' +
        '</div>' +
        '<div class="mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">' + aiHTML + '</div>' +
      '</div>' +
    '</div>';

  const el = $(targetId || 'playerDetail');
  if (!el) return;
  el.innerHTML = html;
  bindMapFallbacks(el);
  el.classList.remove('page-enter', 'player-swap');
  void el.offsetWidth;
  el.classList.add('page-enter', 'player-swap');
  playCmpBars(el);
  playReviewReveal(el);
  if (window.initNumberCounts) window.initNumberCounts(el);
}

/* ------------------------------------------------------------
   7. 页面切换
------------------------------------------------------------ */

function updateSourceLabels(text) {
  document.querySelectorAll('[data-source-label]').forEach(function (el) {
    el.textContent = text;
  });
}

function showToast(type, message) {
  const el = $('jsonToast');
  if (!el) return;
  const color = type === 'error' ? '#FF4D5E' : '#60A5FA';
  el.innerHTML = '<div class="flex items-start gap-2.5">' +
    '<span style="margin-top:5px;height:6px;width:6px;flex:none;border-radius:99px;background:' + color + ';box-shadow:0 0 10px ' + color + '"></span>' +
    '<span>' + esc(message) + '</span></div>';
  el.style.borderColor = type === 'error' ? 'rgba(255,59,78,.45)' : 'rgba(59,130,246,.45)';
  el.style.color = type === 'error' ? '#FFD1D6' : '#DBEAFE';
  el.classList.add('show');
  clearTimeout(window.__jsonToastTimer);
  window.__jsonToastTimer = setTimeout(function () { el.classList.remove('show'); }, 4800);
}

function openJsonPicker() {
  const input = $('jsonFileInput');
  if (!input) return;
  input.value = '';
  input.click();
}

function computeTeamStats(teamKey, players, roundCount) {
  const group = players.filter(function (p) { return p.team === teamKey; });
  const kills = group.reduce(function (s, p) { return s + num(p.k); }, 0);
  const deaths = group.reduce(function (s, p) { return s + num(p.d); }, 0);
  const avg = function (arr) {
    return arr.length ? arr.reduce(function (s, v) { return s + num(v); }, 0) / arr.length : 0;
  };
  const hs = kills
    ? group.reduce(function (s, p) { return s + num(p.hs) * num(p.k); }, 0) / kills
    : 0;
  return {
    rating: +avg(group.map(function (p) { return p.rating; })).toFixed(2),
    adr: +avg(group.map(function (p) { return p.adr; })).toFixed(1),
    kd: +(kills / Math.max(1, deaths)).toFixed(2),
    hs: +hs.toFixed(1),
    fk: group.reduce(function (s, p) { return s + num(p.fk); }, 0),
    clutch: group.reduce(function (s, p) { return s + num(p.clutch); }, 0),
    utilEff: +avg(group.map(function (p) { return p.util && p.util.eff; })).toFixed(1),
    damage: Math.round(group.reduce(function (s, p) { return s + num(p.adr); }, 0) * roundCount),
    spend: Math.round(group.reduce(function (s, p) { return s + num(p.money && p.money.spend); }, 0)),
    equip: Math.round(avg(group.map(function (p) { return p.money && p.money.equip; })))
  };
}

function computeUtility(players) {
  const keys = ['flash', 'smoke', 'molotov', 'he'];
  const out = {};
  ['A', 'B'].forEach(function (k) {
    const group = players.filter(function (p) { return p.team === k; });
    out[k] = keys.map(function (key) {
      return group.reduce(function (s, p) { return s + num(p.util && p.util[key]); }, 0);
    });
  });
  return out;
}

function synthRounds(a, b) {
  a = Math.max(0, Math.round(num(a)));
  b = Math.max(0, Math.round(num(b)));
  const out = [];
  let x = 0, y = 0;
  while (x < a || y < b) {
    if (x < a && (x <= y || y >= b)) { out.push('A'); x++; }
    else { out.push('B'); y++; }
  }
  return out;
}

function normalizePlayer(raw, index) {
  const fallback = PLAYERS[index] || PLAYERS[0];
  const base = PLAYERS.filter(function (p) { return p.id === raw.id; })[0] || fallback;
  const p = Object.assign({}, base, raw);
  p.id = raw.id || ('player-' + (index + 1));
  p.team = (raw.team === 'A' || raw.team === 'B') ? raw.team : base.team;
  p.name = raw.name || base.name;
  p.cn = raw.cn || base.cn;
  p.role = raw.role || base.role;
  p.roleCn = raw.roleCn || base.roleCn;
  p.badge = raw.badge || base.badge;
  ['rating', 'k', 'd', 'a', 'hs', 'adr', 'kast', 'fk', 'clutch', 'share'].forEach(function (key) {
    p[key] = num(raw[key], base[key]);
  });
  p.rank = Math.max(1, Math.round(num(raw.rank, base.rank)));
  p.comp = Object.assign({}, base.comp, raw.comp || {});
  p.money = Object.assign({}, base.money, raw.money || {});
  p.util = Object.assign({}, base.util, raw.util || {});
  p.ai = Object.assign({}, base.ai, raw.ai || {});
  p.radar = (Array.isArray(raw.radar) && raw.radar.length === 5)
    ? raw.radar.map(function (v) { return Math.max(0, Math.min(100, num(v))); })
    : base.radar;
  p.duelNote = raw.duelNote || base.duelNote;
  p.vs = raw.vs || base.vs;
  return p;
}

function normalizeEconomy(raw) {
  const out = {};
  ['A', 'B'].forEach(function (k) {
    const source = (raw && Array.isArray(raw[k])) ? raw[k] : TEAM_ECONOMY[k];
    out[k] = source.map(function (g, i) {
      return {
        name: g.name || ['长枪局', '强起局', '经济局'][i] || ('回合类型 ' + (i + 1)),
        rounds: num(g.rounds),
        wins: num(g.wins),
        losses: num(g.losses)
      };
    });
  });
  return out;
}

function applyDataset(raw, filename) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('JSON 根节点必须是对象');

  /* 单人采集报告：csgo_data 导出的 match.json（mode: solo / schemaVersion: 3） */
  if (raw.mode === 'solo' || raw.schemaVersion === 3) {
    const report = applySoloReportFile(raw, filename);
    renderCurrentPage();
    updateSourceLabels('已导入 · ' + report.filename);
    showToast('success', '已导入个人采集报告 · ' + report.data.rounds.length + ' 回合 · ' + report.filename);
    return;
  }

  if (!Array.isArray(raw.players) || raw.players.length !== 10) {
    throw new Error('players 需要包含 10 位选手');
  }

  const nextPlayers = raw.players.map(normalizePlayer);
  const ids = nextPlayers.map(function (p) { return p.id; });
  if (new Set(ids).size !== ids.length) throw new Error('选手 id 不能重复');
  const countA = nextPlayers.filter(function (p) { return p.team === 'A'; }).length;
  const countB = nextPlayers.filter(function (p) { return p.team === 'B'; }).length;
  if (countA !== 5 || countB !== 5) throw new Error('players 需要每队各 5 人（team: "A" / "B"）');

  const groupA = nextPlayers.filter(function (p) { return p.team === 'A'; });
  const groupB = nextPlayers.filter(function (p) { return p.team === 'B'; });
  groupA.forEach(function (p, i) {
    if (!nextPlayers.some(function (x) { return x.id === p.vs && x.team === 'B'; })) p.vs = groupB[i].id;
  });
  groupB.forEach(function (p, i) {
    if (!nextPlayers.some(function (x) { return x.id === p.vs && x.team === 'A'; })) p.vs = groupA[i].id;
  });

  /* 伤害占比由 ADR 重新计算，保证与导入数据一致 */
  ['A', 'B'].forEach(function (k) {
    const group = nextPlayers.filter(function (p) { return p.team === k; });
    const totalAdr = group.reduce(function (s, p) { return s + num(p.adr); }, 0) || 1;
    let used = 0;
    group.forEach(function (p, i) {
      if (i === group.length - 1) p.share = +(100 - used).toFixed(1);
      else {
        p.share = +(num(p.adr) / totalAdr * 100).toFixed(1);
        used += p.share;
      }
    });
  });

  const nextTeams = {
    A: Object.assign({}, TEAMS.A, raw.teams && raw.teams.A),
    B: Object.assign({}, TEAMS.B, raw.teams && raw.teams.B)
  };
  ['A', 'B'].forEach(function (k) {
    if (!/^#[0-9a-fA-F]{6}$/.test(nextTeams[k].color)) nextTeams[k].color = TEAMS[k].color;
    if (!/^#[0-9a-fA-F]{6}$/.test(nextTeams[k].soft)) nextTeams[k].soft = nextTeams[k].color;
    if (!nextTeams[k].tag) nextTeams[k].tag = TEAMS[k].tag;
    if (!nextTeams[k].cn) nextTeams[k].cn = TEAMS[k].cn;
    if (!nextTeams[k].en) nextTeams[k].en = TEAMS[k].en;
  });

  const nextMatch = Object.assign({}, MATCH, raw.match || {});
  nextMatch.map = nextMatch.map || 'Mirage';
  nextMatch.duration = nextMatch.duration || '--:--';
  nextMatch.event = nextMatch.event || '自定义对局';
  nextMatch.stage = nextMatch.stage || '--';
  nextMatch.mvp = nextPlayers.some(function (p) { return p.id === nextMatch.mvp; })
    ? nextMatch.mvp
    : nextPlayers.slice().sort(function (a, b) { return b.rating - a.rating; })[0].id;

  let nextRounds = Array.isArray(raw.rounds)
    ? raw.rounds.filter(function (w) { return w === 'A' || w === 'B'; })
    : [];
  if (!nextRounds.length) {
    const sc = nextMatch.score;
    const a = Array.isArray(sc) ? sc[0] : (sc && sc.A);
    const b = Array.isArray(sc) ? sc[1] : (sc && sc.B);
    if (a != null && b != null) nextRounds = synthRounds(a, b);
  }
  if (!nextRounds.length) throw new Error('rounds 需要是 "A"/"B" 数组，或在 match.score 中提供比分');

  const roundCount = nextRounds.length;
  nextMatch.halfRounds = Math.min(
    Math.max(1, Math.round(num(nextMatch.halfRounds, Math.ceil(roundCount / 2)))),
    roundCount
  );

  /* 团队汇总由 10 位选手实时计算，保证个人数据与团队数据一致 */
  const nextStats = {
    A: computeTeamStats('A', nextPlayers, roundCount),
    B: computeTeamStats('B', nextPlayers, roundCount)
  };
  const nextEcon = normalizeEconomy(raw.economy);
  const nextUtility = computeUtility(nextPlayers);

  const summaryA = (raw.teamSummaries && Array.isArray(raw.teamSummaries.A))
    ? raw.teamSummaries.A
    : (raw.teamStats && raw.teamStats.A && Array.isArray(raw.teamStats.A.summary) ? raw.teamStats.A.summary : []);
  const summaryB = (raw.teamSummaries && Array.isArray(raw.teamSummaries.B))
    ? raw.teamSummaries.B
    : (raw.teamStats && raw.teamStats.B && Array.isArray(raw.teamStats.B.summary) ? raw.teamStats.B.summary : []);

  PLAYERS = nextPlayers;
  TEAMS = nextTeams;
  MATCH = nextMatch;
  ROUNDS = nextRounds;
  TEAM_STATS = nextStats;
  TEAM_ECONOMY = nextEcon;
  TEAM_UTILITY = nextUtility;
  TEAM_SUMMARIES = { A: summaryA, B: summaryB };
  currentPlayer = nextMatch.mvp;
  window.SOLO_REPORT = null;   /* 导入十人数据集后，个人页回到该数据集的报告 */

  renderCurrentPage();

  updateSourceLabels('已导入 · ' + filename);
  showToast('success', '数据已更新：' + nextPlayers.length + ' 位选手 · ' + roundCount + ' 回合 · ' + filename);
}

function handleJsonFile(file) {
  if (!file) return;
  if (!/\.json$/i.test(file.name)) {
    showToast('error', '请选择 .json 文件');
    return;
  }
  const reader = new FileReader();
  reader.onload = function () {
    try {
      const text = String(reader.result).replace(/^\uFEFF/, '');
      const raw = JSON.parse(text);
      applyDataset(raw, file.name);
    } catch (err) {
      showToast('error', '导入失败：' + err.message);
    }
  };
  reader.onerror = function () { showToast('error', '文件读取失败，请重试'); };
  reader.readAsText(file, 'utf-8');
}

/* ------------------------------------------------------------
   9. 页面初始化（三个页面共用：按当前页面渲染）
------------------------------------------------------------ */
const PAGE = $('page-team') ? 'team' : ($('page-player') ? 'personal' : 'home');

function renderCurrentPage() {
  if (PAGE === 'team') {
    renderMatchMeta();
    renderRoundStrip();
    renderTeamBlocks();
    renderTabs();
    renderPlayer(currentPlayer);
  } else if (PAGE === 'personal') {
    /* 导入过 match.json 就整页展示采集报告，否则回到演示数据 */
    if (window.SOLO_REPORT && typeof renderCollectedSoloReport === 'function') {
      renderCollectedSoloReport(window.SOLO_REPORT.data);
    } else {
      renderMatchMeta();
      const solo = PLAYERS.filter(function (p) { return p.id === MATCH.mvp; })[0] || PLAYERS[0];
      if (solo) renderPlayer(solo.id, 'soloDetail');
    }
  }
  if (window.initNumberCounts) window.initNumberCounts(document);
}

function init() {
  /* 个人页：默认直接展示内置采集报告（js/default-report.js），无需先导入 JSON */
  if (PAGE === 'personal' && !window.SOLO_REPORT && typeof DEFAULT_SOLO_REPORT !== 'undefined') {
    try {
      const builtin = applySoloReportFile(DEFAULT_SOLO_REPORT, '内置采集报告');
      updateSourceLabels('内置采集报告 · ' + (builtin.data.meta.map || '地图未知') + ' · ' + (builtin.data.meta.playerName || '未采集昵称'));
    } catch (err) {
      console.warn('内置采集报告不可用，回落到演示数据：' + err.message);
    }
  }

  renderCurrentPage();

  const fileInput = $('jsonFileInput');
  if (fileInput) {
    fileInput.addEventListener('change', function () {
      handleJsonFile(fileInput.files && fileInput.files[0]);
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
