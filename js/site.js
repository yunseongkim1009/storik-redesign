(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var motion = !!window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = function () { return innerWidth <= 820; };
  if (motion) root.classList.add('motion');

  /* ---------- 첫 화면 조각 ----------
     [이미지, x, y, 너비, 회전, 깊이]  x·y = 화면 중심에서의 거리(화면 폭·높이의 %), 너비 = vw
     깊이가 클수록 스크롤할 때 더 멀리, 더 크게 튀어나갑니다. */
  var HERO = {
    pc: [
      ['kbd', 7, -42, 24, -7, 1.1], ['doxx', -43, -36, 21, 180, 1.5], ['anam45', -16, -36, 9.5, -8, .9],
      ['charger', 36, -20, 13.5, 12, 1.7], ['box65', -37, 17, 15.5, -9, 0], ['bankphoto', 36, 29, 25, 5, 1.8],
      ['cable', -20, 41, 5.6, 22, 1.2], ['anam65', 9, 40, 9.5, 10, 1],
      ['tok3', -27, -20, 6.4, -14, 2.2], ['tok9', 23, -34, 6.6, 10, 2], ['tok2', 29, 11, 5, 12, 2.4],
      ['tok6', -24, 24, 7, -10, 2.3], ['tok1', 47, 4, 5, 0, 2.6], ['tok7', -9, 38, 5.4, -12, 2.1],
      ['tok8', -47, -4, 6.4, 16, 2.5], ['tok5', 21, 40, 6.6, -9, 2], ['tok4', -29, -41, 5.4, 10, 2.2]
    ],
    mo: [
      ['kbd', 25, -36.5, 50, -7, 1.1], ['doxx', -40, -36, 48, 180, 1.4], ['charger', 6, -28.5, 19, 12, 1.7],
      ['box65', -30, 34, 32, -9, 0], ['bankphoto', 30, 35, 54, 6, 1.8],
      ['cable', 0, 41, 11, 16, 1.2],
      ['tok3', -35, -24.5, 16, -14, 2.2], ['tok9', 37, -25, 16, 10, 2], ['tok6', -40, 21, 17, -10, 2.3],
      ['tok2', 42, 22.5, 13, 12, 2.4], ['tok8', 4, 27, 15, 16, 2.2], ['tok5', 5, 46, 17, -8, 2], ['tok4', -11, -41, 13, 10, 2.1]
    ]
  };
  var stage = $('.hero-stage'), box = $('.hero-pieces'), pieces = [], small = isSmall();
  function buildHero() {
    box.innerHTML = '';
    pieces = HERO[small ? 'mo' : 'pc'].map(function (p) {
      var el = document.createElement('div'), im = new Image();
      el.className = 'pc'; el.style.width = p[3] + 'vw';
      im.src = 'images/cut/' + p[0] + '.webp'; im.alt = ''; el.appendChild(im); box.appendChild(el);
      return { el: el, img: im, name: p[0], x: p[1], y: p[2], r: p[4], d: p[5] };
    });
    if (!motion) pieces.forEach(function (p) { p.el.style.transform = 'translate(' + p.x + 'vw,' + p.y + 'vh) rotate(' + p.r + 'deg)'; });
  }
  buildHero();

  /* B2B 배경: 패키지를 줄 맞춰 쌓음 */
  (function () {
    var art = $('.b2b-art');
    function lay() {
      art.innerHTML = '';
      var s = isSmall(), W = art.clientWidth, H = art.clientHeight, w = s ? W * .27 : W * .125, names = ['box65', 'boxpb'];
      for (var r = 0; r < (s ? 1 : 3); r++) for (var c = 0; c < 4; c++) {
        var i = new Image(); i.src = 'images/cut/' + names[(r + c) % 2] + '.webp'; i.alt = '';
        i.style.height = w * 1.62 + 'px'; i.style.width = 'auto'; i.style.maxWidth = 'none';
        i.style.transform = 'translate(' + (s ? c * w * 1.12 - 10 : W * .53 + c * w * 1.12 + (r % 2 ? -w * .5 : 0)) + 'px,' + (s ? H - w * 1.62 - 20 + (c % 2) * 40 : r * w * 1.78 - w * .55) + 'px)';
        art.appendChild(i);
      }
    }
    lay(); var bw = innerWidth; addEventListener('resize', function () { if (innerWidth !== bw) { bw = innerWidth; lay(); } });
  })();

  /* 카테고리에 마우스를 올리면 실제 제품 사진 */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var peek = $('.peek'), pim = $('.peek img');
    $$('.cat a').forEach(function (a) {
      a.addEventListener('pointerenter', function () { var n = a.dataset.img; if (n) { pim.src = 'images/cut/' + n + '.webp'; peek.classList.add('on'); } });
      a.addEventListener('pointermove', function (e) { peek.style.transform = 'translate(' + (e.clientX + 40) + 'px,' + (e.clientY - 60) + 'px)'; });
      a.addEventListener('pointerleave', function () { peek.classList.remove('on'); });
    });
  }

  if (!motion) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var vw = function (n) { return innerWidth * n / 100; }, vh = function (n) { return stage.clientHeight * n / 100; };

  /* ---------- 1. 터지기 + 스크롤하면 화면 밖으로 ---------- */
  var heroTL, state = { burst: 0, out: 0 }, mouse = { x: 0, y: 0, tx: 0, ty: 0 }, heroOn = true;
  var lerp = function (a, b, t) { return a + (b - a) * t; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var expo = gsap.parseEase('expo.out'), pin = gsap.parseEase('power2.in'), pio = gsap.parseEase('power2.inOut');
  function boxScale() { // 다음 장면의 상자와 같은 크기로 맞춤
    var u = $('.u-box img').getBoundingClientRect(), me = pieces.filter(function (p) { return p.name === 'box65'; })[0];
    return $('.u-box img').offsetWidth / me.el.offsetWidth;
  }
  var bs = 1;
  function draw() {
    if (!heroOn) return;
    mouse.x += (mouse.tx - mouse.x) * .07; mouse.y += (mouse.ty - mouse.y) * .07;
    pieces.forEach(function (p, i) {
      var isBox = p.name === 'box65', x, y, s, r, b = state.burst, o = state.out;
      if (isBox) {
        var k = pio(clamp((o - .3) / .7));
        x = lerp(vw(p.x) * b, 0, k); y = lerp(vh(p.y) * b, 0, k); r = lerp(p.r * b, 0, k); s = lerp(lerp(bs * .9, 1, b), bs, k);
      } else {
        var e = pin(clamp(o * 1.25)), f = 1 + e * (1.4 + p.d * 1.5);
        x = vw(p.x) * b * f; y = vh(p.y) * b * f + e * vh(p.y > 0 ? 25 : -25);
        s = lerp(.25, 1, b) * (1 + e * p.d * .9); r = p.r * b + (1 - b) * (i % 2 ? 90 : -90) + e * (i % 2 ? 50 : -50) * p.d;
      }
      var m = (isBox ? .6 : p.d) * (1 - o) * 11;
      p.el.style.transform = 'translate3d(' + (x - mouse.x * m) + 'px,' + (y - mouse.y * m) + 'px,0) rotate(' + r + 'deg) scale(' + s + ')';
      p.el.style.zIndex = isBox ? 5 : i % 4;
    });
  }
  gsap.ticker.add(draw);
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

  var copy = $('.hero-copy');
  gsap.set(copy, { autoAlpha: 0, scale: .82 });
  function intro() {
    bs = boxScale();
    if (scrollY > 80) { state.burst = 1; gsap.set(copy, { autoAlpha: 1, scale: 1 }); return; }
    var tk = pieces.filter(function (p) { return p.name === 'box65'; })[0].img;
    gsap.timeline()
      .to(tk, { keyframes: { rotation: [0, -3, 4, -5, 5, -6, 0], scale: [1, .98, .97, .95, .94, .92, 1] }, duration: .5, ease: 'none' })
      .to(state, { burst: 1, duration: 1.15, ease: 'expo.out' }, .46)
      .to(copy, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.6)' }, .52);
  }
  // 이미지가 준비된 뒤 터뜨림 (최대 1.5초만 기다림)
  Promise.race([
    Promise.all(pieces.map(function (p) { return p.img.decode().catch(function () {}); }).concat(document.fonts ? document.fonts.ready : [])),
    new Promise(function (r) { setTimeout(r, 1500); })
  ]).then(intro);

  heroTL = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .4, onToggle: function (s) { heroOn = s.isActive || s.progress < 1; } } })
    .to(state, { out: 1, duration: 1, ease: 'none' }, 0)
    .fromTo('.hero-copy > *', { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25, duration: .3, ease: 'power1.in' }, .12)
    .to(stage, { backgroundColor: '#151515', duration: .35, ease: 'none' }, .55);

  /* ---------- 2. 패키지 분해 ---------- */
  var ub = $('.unbox');
  ScrollTrigger.create({ trigger: ub, start: 'top top', end: 'max', onToggle: function (s) { ub.classList.toggle('on', s.isActive); } });
  var mm = gsap.matchMedia();
  function unbox(P) {
    var c = '.u-charger', b = '.u-box', k = '.u-cable';
    var at = function (q) { return { x: function () { return vw(q[0]); }, y: function () { return vh(q[1]); }, rotation: q[2] || 0, scale: q[3] || 1 }; };
    gsap.set([b, c, k], { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, transformOrigin: '50% 50%' });
    gsap.set([c, k], { scale: .55 });
    gsap.set('.unbox-copy > *', { autoAlpha: 0, y: 40 });
    gsap.set('.tag, .u-cable figcaption', { autoAlpha: 0 });
    gsap.set('.wires path', { strokeDashoffset: 1 });
    gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: { trigger: ub, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } })
      .to(b, { keyframes: { rotation: [0, -3, 3, -4, 0] }, duration: .25, ease: 'none' })
      .to(b, Object.assign(at(P.box), { duration: 1 }), .25)
      .to(c, Object.assign(at(P.charger), { duration: 1 }), .25)
      .to(k, Object.assign(at(P.cable), { duration: 1 }), .33)
      .to('.unbox-copy > *', { autoAlpha: 1, y: 0, stagger: .06, duration: .4, ease: 'power2.out' }, .85)
      .to('.wires path', { strokeDashoffset: 0, stagger: .12, duration: .35, ease: 'none' }, 1.2)
      .to('.tag, .u-cable figcaption', { autoAlpha: 1, stagger: .1, duration: .15, ease: 'none' }, 1.45)
      .to({}, { duration: .55 });
  }
  mm.add('(min-width:821px)', function () { unbox({ charger: [3, 7], box: [34, 0, 7], cable: [19, 9] }); });
  mm.add('(max-width:820px)', function () { unbox({ charger: [-14, -14], box: [34, -19, 7, .9], cable: [16, -9] }); });

  /* 사진 두 장만 살짝 시차 */
  $$('.bank-photo img, .vow-photo img').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- 3. 핑거톡: 터지고, 부딪히고, 던질 수 있음 ---------- */
  (function () {
    var sec = $('.toks'), els = $$('.toks-field img'), txt = $('.toks h2'), act = $('.toks-act'), Z = {}, W, H, T = [], run = false, seen = false, grab = null;
    function size() {
      W = sec.clientWidth; H = sec.clientHeight;
      var s = sec.getBoundingClientRect(), a = txt.getBoundingClientRect(), b = act.getBoundingClientRect();
      Z = { x: W / 2, y: (a.top + b.bottom) / 2 - s.top, w: a.width / 2, h: (b.bottom - a.top) / 2 };
      T.forEach(function (t) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight || t.w; t.rad = (t.w + t.h) / 4 * .94; t.x = Math.min(Math.max(t.x, t.rad), W - t.rad); t.y = Math.min(Math.max(t.y, t.rad), H - t.rad); });
    }
    T = els.map(function (el, i) { return { el: el, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, i: i }; });
    function boom() {
      size();
      T.forEach(function (t, i) {
        var a = i / T.length * Math.PI * 2 + .35 + (Math.random() - .5) * .3, v = Math.hypot(W * Math.cos(a), H * Math.sin(a)) * (1.5 + Math.random() * .35);
        t.x = W / 2 + Math.cos(a) * 20; t.y = H / 2 + Math.sin(a) * 20; t.vx = Math.cos(a) * v; t.vy = Math.sin(a) * v; t.va = (Math.random() - .5) * 700; t.free = .35;
      });
    }
    function step(time, dms) {
      if (!run) return;
      var dt = Math.min(dms / 1000, .033), i, j;
      T.forEach(function (t) {
        if (t.free > 0) t.free -= dt;
        if (grab && grab.t === t) {
          t.vx = (grab.x - t.x) / dt * .35; t.vy = (grab.y - t.y) / dt * .35; t.x += (grab.x - t.x) * .35; t.y += (grab.y - t.y) * .35; t.va *= .9;
        } else { t.x += t.vx * dt; t.y += t.vy * dt; var f = Math.exp(-3.1 * dt); t.vx *= f; t.vy *= f; t.va *= Math.exp(-2.6 * dt); }
        // 제목·버튼 위에 멈추지 않도록 바깥으로 살살 밀어냄
        if (!(t.free > 0) && !(grab && grab.t === t)) {
          var ox = Z.w + t.rad - Math.abs(t.x - Z.x), oy = Z.h + t.rad - Math.abs(t.y - Z.y);
          if (ox > 0 && oy > 0) {
            if (W > 820 && ox < oy) t.vx += (t.x < Z.x ? -1 : 1) * 1500 * dt; else t.vy += (t.y < Z.y ? -1 : 1) * 1500 * dt;
          }
        }
        t.a += t.va * dt;
        if (t.x < t.rad) { t.x = t.rad; t.vx = Math.abs(t.vx) * .6; } if (t.x > W - t.rad) { t.x = W - t.rad; t.vx = -Math.abs(t.vx) * .6; }
        if (t.y < t.rad) { t.y = t.rad; t.vy = Math.abs(t.vy) * .6; } if (t.y > H - t.rad) { t.y = H - t.rad; t.vy = -Math.abs(t.vy) * .6; }
      });
      for (i = 0; i < T.length; i++) for (j = i + 1; j < T.length; j++) {
        var p = T[i], q = T[j]; if (p.free > 0 || q.free > 0) continue;
        var dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, o = p.rad + q.rad - d;
        if (o > 0) {
          dx /= d; dy /= d; p.x -= dx * o / 2; p.y -= dy * o / 2; q.x += dx * o / 2; q.y += dy * o / 2;
          var rv = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy;
          if (rv < 0) { var im = -rv * .85; p.vx -= dx * im; p.vy -= dy * im; q.vx += dx * im; q.vy += dy * im; p.va -= im * .2; q.va += im * .2; }
        }
      }
      T.forEach(function (t) { t.el.style.transform = 'translate3d(' + (t.x - t.w / 2) + 'px,' + (t.y - t.h / 2) + 'px,0) rotate(' + t.a + 'deg)'; });
    }
    gsap.ticker.add(step);
    T.forEach(function (t) {
      var pos = function (e) { var r = sec.getBoundingClientRect(); return { t: t, x: e.clientX - r.left, y: e.clientY - r.top }; };
      t.el.addEventListener('pointerdown', function (e) { grab = pos(e); t.el.setPointerCapture(e.pointerId); T.forEach(function (o) { o.el.style.zIndex = o === t ? 2 : 1; }); });
      t.el.addEventListener('pointermove', function (e) { if (grab && grab.t === t) grab = pos(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { t.el.addEventListener(n, function () { grab = null; }); });
    });
    $('#boom').addEventListener('click', boom);
    gsap.set(els, { autoAlpha: 0 });
    new IntersectionObserver(function (en) {
      en.forEach(function (e) { run = e.isIntersecting; if (e.intersectionRatio > .45 && !seen) { seen = true; gsap.set(els, { autoAlpha: 1 }); boom(); } });
    }, { threshold: [0, .5] }).observe(sec);
    addEventListener('resize', size);
  })();

  /* B2B 상자가 아래에서 쌓임 */
  gsap.from('.b2b-art', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.b2b', start: 'top bottom', end: 'top 20%', scrub: .4 } });

  var w0 = innerWidth;
  addEventListener('resize', function () {
    if (innerWidth === w0) return; w0 = innerWidth;
    if (small !== isSmall()) { small = isSmall(); buildHero(); }
    bs = boxScale(); ScrollTrigger.refresh();
  });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
