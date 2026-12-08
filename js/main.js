/* БЕЗДНА — интерактив: меню, появление секций, глубиномер. Только transform/opacity. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- мобильное меню --- */
  var head = document.querySelector('.site-head');
  var toggle = document.querySelector('.nav-toggle');
  if (head && toggle) {
    toggle.addEventListener('click', function () {
      var open = head.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && head.classList.contains('nav-open')) {
        head.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
    document.querySelectorAll('.site-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        head.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* --- появление секций при прокрутке --- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  /* --- глубиномер на главной --- */
  var descent = document.querySelector('[data-descent]');
  if (descent) {
    var gauge = descent.querySelector('[data-gauge]');
    var readout = descent.querySelector('[data-gauge-m]');
    var zone = descent.querySelector('[data-gauge-zone]');
    var MAX = 10935;

    var zones = [
      [0, 'поверхность'],
      [1, 'фотическая зона — ещё есть свет'],
      [200, 'сумеречная зона — свет угасает'],
      [1000, 'полночная зона — вечная ночь'],
      [4000, 'абиссаль — равнины тьмы'],
      [6000, 'хадаль — мир желобов'],
      [10600, 'дно Челленджер-депс']
    ];

    function fmt(n) { return n.toLocaleString('ru-RU'); }

    function zoneFor(m) {
      var name = zones[0][1];
      for (var i = 0; i < zones.length; i++) {
        if (m >= zones[i][0]) name = zones[i][1];
      }
      return name;
    }

    var ticking = false;
    function update() {
      ticking = false;
      var rect = descent.getBoundingClientRect();
      var total = descent.offsetHeight - window.innerHeight;
      var passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      var p = passed / Math.max(total, 1);
      var meters = Math.round(p * MAX);
      if (gauge) gauge.style.setProperty('--p', p.toFixed(4));
      if (readout) readout.textContent = fmt(meters);
      if (zone) zone.textContent = zoneFor(meters);
    }

    if (reduceMotion) {
      /* без анимации: фиксируем дно сразу */
      if (gauge) gauge.style.setProperty('--p', '1');
      if (readout) readout.textContent = fmt(MAX);
      if (zone) zone.textContent = zoneFor(MAX);
      return;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
