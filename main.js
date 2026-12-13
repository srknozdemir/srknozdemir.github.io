(function () {
  'use strict';
  var root = document.documentElement;

  /* ---- year ---- */
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* ---- theme (dark is default; remember choice) ---- */
  var themeBtn = document.getElementById('theme');
  var saved = localStorage.getItem('so-theme');
  if (saved === 'light') root.setAttribute('data-theme', 'light');
  themeBtn.addEventListener('click', function () {
    var light = root.getAttribute('data-theme') === 'light';
    if (light) { root.removeAttribute('data-theme'); localStorage.setItem('so-theme', 'dark'); }
    else { root.setAttribute('data-theme', 'light'); localStorage.setItem('so-theme', 'light'); }
  });

  /* ---- language TR/EN ---- */
  var lang = localStorage.getItem('so-lang') || 'en';
  var langBtn = document.getElementById('lang');
  var langLabel = document.getElementById('lang-label');
  function applyLang(l) {
    lang = l;
    localStorage.setItem('so-lang', l);
    langLabel.textContent = (l === 'en') ? 'TR' : 'EN';
    root.setAttribute('lang', l);
    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute('data-' + l);
      if (v !== null) nodes[i].innerHTML = v;
    }
  }
  if (lang === 'tr') applyLang('tr');
  langBtn.addEventListener('click', function () { applyLang(lang === 'en' ? 'tr' : 'en'); });

  /* ---- mobile menu ---- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  burger.addEventListener('click', function () {
    burger.classList.toggle('open');
    nav.classList.toggle('open');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { burger.classList.remove('open'); nav.classList.remove('open'); }
  });
  function closeMenu(){ burger.classList.remove('open'); nav.classList.remove('open'); }
  document.addEventListener('click', function (e) {
    if (!nav.classList.contains('open')) return;
    if (nav.contains(e.target) || burger.contains(e.target)) return;
    closeMenu();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---- top bar solid on scroll + progress bar ---- */
  var topbar = document.getElementById('topbar');
  var prog = document.getElementById('scroll-progress');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    topbar.classList.toggle('solid', y > 40);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---- reveal on view (one entrance per element) ---- */
  var reveals = document.querySelectorAll('.reveal');
  // stagger index within a grid/list
  ['.rgrid', '.sgrid', '.pubs'].forEach(function (sel) {
    var p = document.querySelector(sel);
    if (!p) return;
    var kids = p.querySelectorAll('.reveal');
    for (var i = 0; i < kids.length; i++) kids[i].style.setProperty('--i', i);
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- smooth anchor scroll (respects reduced motion) ---- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });
})();
