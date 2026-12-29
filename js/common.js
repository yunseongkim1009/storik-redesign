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
})();
