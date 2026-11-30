/* ============================================================
   个性化动效 · 共享脚本（三个页面通用）
   顶部滚动进度条 / 数字滚动 / 静态面板滚动显现 / 首屏聚光
============================================================ */
(function () {
  'use strict';

  /* 演示站默认播全部动效：不依赖系统的"减少动态效果"偏好；
     需要关闭时用地址栏 ?motion=off（或 ?motion=0） */
  var forceMotion = !/[?&]motion=(off|0)(&|$)/.test(window.location.search);
  if (forceMotion) document.documentElement.classList.add('force-motion');

  var reduceMotion = !forceMotion && window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     1. 顶部滚动进度条
  ------------------------------------------------------------ */
  var progress = document.createElement('div');
  progress.id = 'scrollProgress';
  document.body.appendChild(progress);

  var progressTick = false;
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    progressTick = false;
  }
  window.addEventListener('scroll', function () {
    if (progressTick) return;
    progressTick = true;
    requestAnimationFrame(updateProgress);
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* ------------------------------------------------------------
     2. 数字滚动（[data-count] 与报告中的关键数字）
  ------------------------------------------------------------ */
  var countCandidates = document.querySelectorAll('[data-count]');
  var countEls = [];
  [].forEach.call(countCandidates, function (el) {
    if (countEls.indexOf(el) > -1) return;
    var raw = (el.dataset.count !== undefined ? el.dataset.count : el.textContent).replace(/,/g, '').trim();
    if (!/^-?\d+(\.\d+)?$/.test(raw)) return;
    countEls.push({
      el: el,
      target: parseFloat(raw),
      decimals: (raw.split('.')[1] || '').length,
      useLocale: el.textContent.indexOf(',') > -1 || el.dataset.format === 'locale'
    });
  });

  function formatCount(value, item) {
    var text = value.toFixed(item.decimals);
    if (item.useLocale) {
      text = Number(text).toLocaleString('en-US', {
        minimumFractionDigits: item.decimals,
        maximumFractionDigits: item.decimals
      });
    }
    return text;
  }

  function animateCount(item) {
    var start = performance.now();
    var duration = 950;
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      item.el.textContent = formatCount(item.target * eased, item);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (!reduceMotion && countEls.length) {
    if (!('IntersectionObserver' in window)) {
      countEls.forEach(animateCount);
    } else {
      var countIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var item = countEls.filter(function (c) { return c.el === entry.target; })[0];
          if (item) animateCount(item);
          countIO.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      countEls.forEach(function (c) { countIO.observe(c.el); });
    }
  }

  /* ------------------------------------------------------------
     2.5 通用数字滚动：[data-count-up] 标记的元素进入视野后，
         把文本中的数字（可带 $ / % / 后缀）从 0 递增到目标值
         —— team / personal 的动态内容由 render.js 渲染后调用
  ------------------------------------------------------------ */
  function collectCountParts(el) {
    var parts = [];
    (function walk(node) {
      for (var c = node.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) {
          var raw = c.nodeValue;
          var re = /-?\d[\d,]*(?:\.\d+)?/g;
          var tokens = [];
          var m;
          while ((m = re.exec(raw))) {
            var text = m[0];
            var clean = text.replace(/,/g, '');
            if (!/^-?\d+(\.\d+)?$/.test(clean)) continue;
            tokens.push({
              start: m.index,
              end: m.index + text.length,
              target: parseFloat(clean),
              decimals: (clean.split('.')[1] || '').length,
              locale: text.indexOf(',') > -1
            });
          }
          if (tokens.length) parts.push({ node: c, raw: raw, tokens: tokens });
        } else if (c.nodeType === 1) {
          walk(c);
        }
      }
    })(el);
    return parts;
  }

  function formatToken(token, value) {
    var text = value.toFixed(token.decimals);
    if (token.locale) {
      text = Number(text).toLocaleString('en-US', {
        minimumFractionDigits: token.decimals,
        maximumFractionDigits: token.decimals
      });
    }
    return text;
  }

  function animateNumberGroup(group) {
    var start = performance.now();
    var duration = 950;
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      group.parts.forEach(function (part) {
        var out = '', last = 0;
        part.tokens.forEach(function (token) {
          out += part.raw.slice(last, token.start) + formatToken(token, token.target * eased);
          last = token.end;
        });
        part.node.nodeValue = out + part.raw.slice(last);
      });
      if (t < 1) requestAnimationFrame(frame);
      else {
        group.parts.forEach(function (part) { part.node.nodeValue = part.raw; });
      }
    }
    requestAnimationFrame(frame);
  }

  window.initNumberCounts = function (root) {
    if (reduceMotion) return;
    var scope = root || document;
    var nodes = [].slice.call(scope.querySelectorAll('[data-count-up]:not([data-cu])'));
    if (!nodes.length) return;
    var groups = [];
    nodes.forEach(function (el) {
      el.setAttribute('data-cu', '');
      var parts = collectCountParts(el);
      if (parts.length) groups.push({ el: el, parts: parts });
    });
    if (!groups.length) return;
    if (!('IntersectionObserver' in window)) {
      groups.forEach(animateNumberGroup);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var group = groups.filter(function (g) { return g.el === entry.target; })[0];
        if (group) animateNumberGroup(group);
      });
    }, { threshold: 0.5 });
    groups.forEach(function (g) { io.observe(g.el); });
  };

  /* ------------------------------------------------------------
     3. 静态面板滚动显现（team / personal）
        首页交由 home.js 的 data-reveal 处理，这里自动跳过
  ------------------------------------------------------------ */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var panels = [].filter.call(document.querySelectorAll('.panel'), function (el) {
      if (el.closest('#playerDetail') || el.closest('#soloDetail')) return false;
      if (el.closest('[data-reveal]')) return false;
      /* 首屏可见的面板交给页面入场动画 */
      return el.getBoundingClientRect().top > window.innerHeight * 0.9;
    });
    if (panels.length) {
      var panelIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          panelIO.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      panels.forEach(function (el) {
        el.classList.add('auto-reveal');
        panelIO.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------
     4. 首屏预览卡：指针跟随聚光
  ------------------------------------------------------------ */
  var hero = document.getElementById('heroPreview');
  if (hero && !reduceMotion) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(2) + '%');
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(2) + '%');
    });
  }
})();