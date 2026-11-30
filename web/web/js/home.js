/* 首页交互：目录跳转、右侧内容导航、滚动显现 */
const $ = (id) => document.getElementById(id);

function jumpTo(id) {
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = $(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setupContentNav() {
  const nav = $('contentNav');
  if (!nav) return;
  const items = nav.querySelectorAll('[data-jump]');
  const ids = ['top', 'background', 'features', 'innovation', 'stack'];

  items.forEach(function (btn) {
    btn.addEventListener('click', function () { jumpTo(btn.dataset.jump); });
  });

  let ticking = false;
  function update() {
    const y = window.scrollY + 200;
    let current = 'top';
    ids.slice(1).forEach(function (id) {
      const el = $(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= y) current = id;
      }
    });
    items.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.jump === current);
    });
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.refreshContentNav = update;
  update();
}

function setupReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  items.forEach(function (el) { io.observe(el); });
}

/* ------------------------------------------------------------
   8.5 JSON 数据导入
------------------------------------------------------------ */

/* 初始化 */
function initHome() {
  setupContentNav();
  setupReveal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHome);
} else {
  initHome();
}
