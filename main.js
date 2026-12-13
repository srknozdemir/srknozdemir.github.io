(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  // Preferences must never prevent the page working when storage is blocked.
  const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = $('#theme');
  const language = $('#lang');
  const menu = $('#burger');
  const nav = $('#nav');
  const publications = [...document.querySelectorAll('.pub')];
  let lang = read('so-lang') === 'tr' ? 'tr' : 'en';
  const labels = {
    en: { search:'Title, author or journal', count:'publications', menu:'Open menu', close:'Close menu', theme:'Use dark theme', light:'Use light theme', language:'Türkçeye geç', title:'Dr. Serkan Özdemir — Forest Ecology', description:'Dr. Serkan Özdemir — Associate Professor of Forest Ecology at Isparta University of Applied Sciences. Biodiversity, species distribution modelling, Mediterranean forests.' },
    tr: { search:'Başlık, yazar veya dergi', count:'yayın', menu:'Menüyü aç', close:'Menüyü kapat', theme:'Koyu temaya geç', light:'Açık temaya geç', language:'Switch to English', title:'Dr. Serkan Özdemir — Orman Ekolojisi', description:'Dr. Serkan Özdemir — Isparta Uygulamalı Bilimler Üniversitesi Orman Ekolojisi Doçenti. Biyoçeşitlilik, tür dağılım modellemesi ve Akdeniz ormanları.' }
  };
  function updateLabels() {
    const l = labels[lang];
    theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? l.light : l.theme);
    theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    language.setAttribute('aria-label', l.language);
    menu.setAttribute('aria-label', nav.classList.contains('open') ? l.close : l.menu);
  }
  function setTheme(value) { root.dataset.theme = value; save('so-theme', value); updateLabels(); }
  setTheme(read('so-theme') === 'dark' ? 'dark' : 'light');
  theme.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  const normalize = (text) => text.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  function filterPublications() {
    const query = normalize($('#publication-search').value.trim());
    const year = $('#publication-year').value;
    let count = 0;
    publications.forEach((publication) => {
      const match = (year === 'all' || publication.querySelector('.y').textContent === year) && normalize(publication.textContent).includes(query);
      publication.hidden = !match;
      if (match) { count++; publication.classList.add('in'); }
    });
    $('#publication-count').textContent = `${count} ${lang === 'en' && count === 1 ? 'publication' : labels[lang].count}`;
    $('#no-publications').hidden = count !== 0;
  }
  function setLanguage(value) {
    lang = value; root.lang = lang; save('so-lang', lang);
    document.querySelectorAll('[data-en][data-tr]').forEach((node) => { node.textContent = node.dataset[lang]; });
    $('#lang-label').textContent = lang === 'en' ? 'TR' : 'EN';
    $('#publication-search').placeholder = labels[lang].search;
    document.title = labels[lang].title;
    $('meta[name="description"]').content = labels[lang].description;
    updateLabels(); filterPublications();
  }
  language.addEventListener('click', () => setLanguage(lang === 'en' ? 'tr' : 'en'));
  function closeMenu(returnFocus = false) {
    nav.classList.remove('open'); menu.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); updateLabels();
    if (returnFocus) menu.focus();
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); menu.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); updateLabels();
  });
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('click', (event) => { if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && nav.classList.contains('open')) closeMenu(true); });
  matchMedia('(min-width:901px)').addEventListener('change', () => closeMenu());
  $('.publication-tools').hidden = false;
  $('#publication-search').addEventListener('input', filterPublications);
  $('#publication-year').addEventListener('change', filterPublications);
  $('#yr').textContent = new Date().getFullYear();
  setLanguage(lang);
  let scheduled = false;
  function onScroll() {
    const y = window.scrollY;
    $('#topbar').classList.toggle('solid', y > 30);
    const height = root.scrollHeight - innerHeight;
    $('#scroll-progress').style.width = `${height > 0 ? Math.min(100, y / height * 100) : 0}%`;
    scheduled = false;
  }
  addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if ('IntersectionObserver' in window) {
    if (!motion.matches) {
      root.classList.add('motion-ready');
      const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); reveal.unobserve(entry.target); }
      }), { threshold: 0.06 });
      document.querySelectorAll('.reveal').forEach((node) => reveal.observe(node));
    }
    const sections = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        nav.querySelectorAll('a').forEach((link) => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }), { rootMargin: '-15% 0px -55% 0px' });
    document.querySelectorAll('main > section').forEach((section) => sections.observe(section));
  }
  motion.addEventListener('change', () => { if (motion.matches) root.classList.remove('motion-ready'); });
})();
