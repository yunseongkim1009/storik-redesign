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

  /* 흔들기 (gsap 필요). 직선 키프레임 대신 사인파라 끊기지 않음
     shake.build : 점점 세게 떨다가 움츠림 → 터지기 직전에 사용
     shake.jelly : 한 대 맞은 젤리처럼 출렁이다 멈춤 */
  window.shake = {
    build: function (el, dur, amp) {
      var o = { t: 0 }, tl = gsap.timeline(), R = gsap.quickSetter(el, 'rotation', 'deg'), X = gsap.quickSetter(el, 'x', 'px'), x0 = +gsap.getProperty(el, 'x');
      return tl.to(o, { t: 1, duration: dur, ease: 'none', onUpdate: function () {
          var t = o.t, a = t * t * (1 - Math.pow(t, 14)), w = dur * (7 * t + 3 * t * t) * Math.PI * 2; // 7Hz → 13Hz
          R(Math.sin(w) * amp * a); X(x0 + Math.sin(w * .5 + 1) * amp * .9 * a);
        } }, 0)
        .to(el, { scaleX: 1.07, scaleY: .88, transformOrigin: '50% 100%', duration: dur * .3, ease: 'power2.inOut' }, dur * .7)
        .to(el, { scaleX: 1, scaleY: 1, duration: .7, ease: 'elastic.out(1.1,.4)' }, dur);
    },
    jelly: function (el, amp) {
      var o = { t: 0 }, R = gsap.quickSetter(el, 'rotation', 'deg'), r0 = el._r0 === undefined ? (el._r0 = +gsap.getProperty(el, 'rotation')) : el._r0;
      if (el._j) el._j.kill();
      return el._j = gsap.timeline()
        .to(o, { t: 1, duration: .9, ease: 'none', onUpdate: function () { R(r0 + amp * Math.exp(-4.5 * o.t) * (1 - o.t) * Math.sin(o.t * 27)); } }, 0)
        .fromTo(el, { scaleX: 1.14, scaleY: .84 }, { scaleX: 1, scaleY: 1, duration: .9, ease: 'elastic.out(1.2,.32)' }, 0);
    }
  };
  /* 누른 자리에서 톡이 튀어나옴 */
  window.burst = function (x, y, imgs, n) {
    for (var i = 0; i < n; i++) (function (i) {
      var im = imgs[Math.floor(Math.random() * imgs.length)].cloneNode(), a = i / n * 6.28 + Math.random(), d = 110 + Math.random() * 130;
      im.removeAttribute('style'); im.alt = ''; im.className = 'pop'; document.body.appendChild(im);
      gsap.set(im, { x: x - 32, y: y - 32, scale: .2 });
      gsap.to(im, { x: '+=' + Math.cos(a) * d, duration: 1.2, ease: 'power1.out' });
      gsap.to(im, { rotation: Math.random() * 300 - 150, scale: 1, duration: 1.2, ease: 'power2.out' });
      gsap.timeline({ onComplete: function () { im.remove(); } }).to(im, { y: '+=' + (Math.sin(a) * d * .7 - 90), duration: .4, ease: 'power2.out' }).to(im, { y: '+=' + (innerHeight + 200), duration: .8, ease: 'power2.in' });
    })(i);
  };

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
