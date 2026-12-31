(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var small = innerWidth <= 820, motion = !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motion) document.documentElement.classList.add('motion');

  /* 브랜드: OX 퀴즈 */
  var ox = $$('.ox li'), done = 0, ok = 0;
  ox.forEach(function (li) {
    $$('button', li).forEach(function (b) {
      b.addEventListener('click', function () {
        if (li.classList.contains('done')) return;
        var hit = b.dataset.v === li.dataset.a; done++; if (hit) ok++;
        li.classList.add('done', hit ? 'yes' : 'no'); b.classList.add('pick');
        $$('button', li).forEach(function (o) { o.setAttribute('aria-disabled', 'true'); });
        if (motion) { shake.jelly(b, hit ? 14 : 22); if (hit) { var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, $$('.tokgrid img'), 6); } }
        if (done === ox.length) $('.ox-r').textContent = ok === 3 ? '3개 다 맞음. 스토릭 찐팬 인정.' : '3개 중 ' + ok + '개 맞음. 이제 다 알았으니 됐어요.';
      });
    });
  });

  /* 문의: 필수 칸을 채울수록 충전 */
  var f = $('.ct form');
  if (f) {
    var need = ['name', 'phone', 'email', 'subject', 'message', 'agree'], was = 0, dog = $('.ct-dog');
    var chg = function () {
      var n = need.filter(function (k) { var e = f.elements[k]; return e.type === 'checkbox' ? e.checked : e.value.trim() && e.checkValidity(); }).length, p = Math.round(n / need.length * 100);
      $('.chg i').style.width = p + '%'; $('.chg').classList.toggle('full', p === 100);
      $('.chg b').textContent = p === 100 ? '완충! 이제 보내면 돼요' : '문의 충전 ' + p + '%';
      if (n > was && motion) shake.jelly(dog, 16); was = n;
    };
    f.addEventListener('input', chg); f.addEventListener('change', chg); addEventListener('pageshow', chg); chg();
  }

  /* 접수 완료: 핑거톡 9개가 문구 둘레에 자리 잡음 (x, y = 화면 중심에서 %) */
  var ring = small
    ? [[-34, -36], [2, -39], [36, -33], [-38, 27], [38, 25], [-14, 33], [18, 38], [-30, 43], [40, 43]]
    : [[-40, -30], [-17, -37], [11, -38], [37, -30], [43, 4], [35, 34], [8, 39], [-19, 38], [-42, 16]];
  var ty = [].slice.call(document.querySelectorAll('.ty-art img'));
  var place = function (i) { return { x: ring[i][0] * innerWidth / 100, y: ring[i][1] * innerHeight / 100 }; };
  ty.forEach(function (el, i) { var p = place(i); el.style.transform = 'translate(-50%,-50%) translate(' + p.x + 'px,' + p.y + 'px)'; });

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger);

  if (ty.length) {
    gsap.set(ty, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: .2 });
    ty.forEach(function (el, i) { var p = place(i); gsap.to(el, { x: p.x, y: p.y, scale: 1, rotation: (i % 2 ? 1 : -1) * (6 + i * 2), duration: 1.2, delay: .15, ease: 'expo.out' }); });
  }

  /* 브랜드: 번개가 내리꽂히면 글자가 양쪽으로 튕겨 나갔다가 돌아옴 */
  if ($('.logo')) {
    var strike = gsap.timeline({ delay: .35 })
      .fromTo('.lg-b', { yPercent: -330, xPercent: 26 }, { yPercent: 0, xPercent: 0, duration: .2, ease: 'power3.in' })
      .to('.lg-l', { xPercent: -13, rotation: -5, duration: .16, ease: 'power3.out' }, .2)
      .to('.lg-r', { xPercent: 13, rotation: 5, duration: .16, ease: 'power3.out' }, .2)
      .fromTo('.logo', { y: 22 }, { y: 0, duration: .9, ease: 'elastic.out(1.3,.22)' }, .2)
      .to('.lg-l,.lg-r', { xPercent: 0, rotation: 0, duration: .85, ease: 'elastic.out(1,.55)' }, .42);
    var hits = 1, lines = ['한 방', '두 방', '세 방', '네 방', '다섯 방'];
    var again = function () {
      strike.restart(); hits++;
      $('.hit-n').textContent = hits > 9 ? hits + '방째. 손 안 아파요?' : (lines[hits - 1] || hits + '방') + '째';
      setTimeout(function () { var r = $('.logo').getBoundingClientRect(); burst(r.left + r.width * .46, r.top + r.height / 2, $$('.tokgrid img'), Math.min(4 + hits, 12)); }, 550);
    };
    $('.logo').addEventListener('click', again); $('#hit').addEventListener('click', again);
  }

  /* 브랜드: 핑거톡이 한 점에서 퍼져 3×3으로 */
  var g = $('.tokgrid');
  if (g) {
    var t = [].slice.call(g.children), off = function (el) {
      return { x: g.clientWidth / 2 - el.offsetLeft - el.offsetWidth / 2, y: g.clientHeight / 2 - el.offsetTop - el.offsetHeight / 2 };
    };
    gsap.from(t, { x: function (i, el) { return off(el).x; }, y: function (i, el) { return off(el).y; }, scale: .4, rotation: function (i) { return (i % 2 ? 1 : -1) * 80; }, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 45%' } });
  }

  $$('.tokgrid img').forEach(function (el) { el.addEventListener('pointerenter', function () { shake.jelly(el, 14); }); });
  if ($('.ty')) $('.ty').addEventListener('click', function (e) { if (!e.target.closest('a')) burst(e.clientX, e.clientY, ty, 7); });

  /* 회사 소개: 옆으로 넘기는 카드 */
  var deck = $$('.deck li');
  if (deck.length) {
    var busy = false, pose = function (i) { return { x: i * 10, y: i * 13, rotation: [-2, 3, -4, 5][i], scale: 1 - i * .035, zIndex: 10 - i }; };
    deck.forEach(function (el, i) { gsap.set(el, pose(i)); });
    var lay = function (d) { deck.forEach(function (el, i) { gsap.to(el, Object.assign(pose(i), { duration: d, ease: 'back.out(1.6)' })); }); };
    var fling = function (dir) {
      if (busy) return; busy = true; var el = deck[0];
      gsap.to(el, { x: dir * Math.min(innerWidth, 620), rotation: dir * 26, duration: .28, ease: 'power2.in', onComplete: function () { deck.push(deck.shift()); gsap.set(el, { zIndex: 1 }); lay(.55); busy = false; } });
    };
    deck.forEach(function (el) {
      var st = null;
      el.addEventListener('pointerdown', function (e) { if (el !== deck[0] || busy) return; st = { x: e.clientX, t: e.timeStamp }; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', function (e) { if (st) { var d = e.clientX - st.x; gsap.set(el, { x: d, rotation: -2 + d * .05 }); } });
      var up = function (e) { if (!st) return; var d = e.clientX - st.x, v = d / Math.max(1, e.timeStamp - st.t); st = null; if (e.type === 'pointerup' && (Math.abs(d) > 90 || Math.abs(v) > .5 && Math.abs(d) > 20)) fling(d > 0 ? 1 : -1); else lay(.5); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    $('#deck-next').addEventListener('click', function () { fling(1); });
  }
  /* 회사 소개: 영수증 출력 */
  if ($('.rcp')) gsap.from('.rcp', { yPercent: -100, ease: 'steps(28)', duration: 2.2, scrollTrigger: { trigger: '.rcp-slot', start: 'top 65%' } });

  /* 회사 소개: 패키지 두 개가 아래에서 솟음 */
  if ($('.ab-art')) gsap.from('.ab-art img', { y: '+=' + innerHeight, rotation: 0, duration: 1, stagger: .12, ease: 'back.out(1.1)', delay: .15 });
  if ($('.ct-dog')) gsap.from('.ct-dog', { scale: 0, rotation: -60, duration: .7, delay: .3, ease: 'back.out(1.8)' });

  gsap.utils.toArray('.photo').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
})();
