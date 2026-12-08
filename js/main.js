/* БЕЗДНА — интерактив: меню и глубиномер-рейл. Только transform/opacity. */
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

  /* --- глубиномер на главной --- */
  var descent = document.querySelector('[data-descent]');
  if (descent) {
    var rail = descent.querySelector('[data-gauge]');
    var readout = descent.querySelector('[data-gauge-m]');
    var zone = descent.querySelector('[data-gauge-zone]');
    var MAX = 10935;

    var zones = [
      [0, 'поверхность'],
      [1, 'фотическая зона'],
      [200, 'сумеречная зона'],
      [1000, 'полночная зона'],
      [4000, 'абиссаль'],
      [6000, 'хадаль'],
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
      var vh = window.innerHeight || 1;
      var inView = rect.top < vh * 0.6 && rect.bottom > vh * 0.4;
      if (rail) rail.classList.toggle('is-live', inView);

      var total = descent.offsetHeight - vh;
      var passed = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      var p = passed / Math.max(total, 1);
      var meters = Math.round(p * MAX);
      if (rail) rail.style.setProperty('--p', p.toFixed(4));
      if (readout) readout.textContent = fmt(meters);
      if (zone) zone.textContent = zoneFor(meters);
    }

    if (reduceMotion) {
      /* без анимации: рейл не показываем, текст в главах самодостаточен */
      if (rail) rail.style.display = 'none';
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
