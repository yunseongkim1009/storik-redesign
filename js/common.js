(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  /* ---------- 메뉴 ---------- */
  var hd = $('.hd'), btn = $('.hd-btn'), last = 0;
  function menu(open) { hd.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? '닫기' : '메뉴'; }
  btn.addEventListener('click', function () { menu(!hd.classList.contains('open')); });
  $$('.hd-nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  addEventListener('scroll', function () {
    var y = scrollY;
    if (Math.abs(y - last) < 6) return;
    hd.classList.toggle('away', y > last && y > 200 && !hd.classList.contains('open'));
    hd.classList.toggle('solid', y > (document.querySelector('.hero') ? innerHeight * 1.4 : 40));
    last = y;
  }, { passive: true });

  /* 배터리: 스크롤 진행만큼 3% → 100% */
  var bat = $('.bat'), bn = $('.bat b'), tick = 0;
  function charge() {
    tick = 0;
    var max = document.documentElement.scrollHeight - innerHeight, p = Math.max(0, Math.min(1, max > 0 ? scrollY / max : 1));
    var n = Math.round(3 + 97 * (p > .995 ? 1 : p));
    bat.style.setProperty('--p', n / 100); bn.textContent = n === 100 ? '완충' : n + '%';
    bat.className = 'bat' + (n > 70 ? ' full' : n > 20 ? ' mid' : '');
  }
  addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(charge); }, { passive: true });
  addEventListener('resize', charge); addEventListener('load', charge); charge();
})();
