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
      ['kbd', 3, -42, 23, -7, 1.1], ['doxx', -43, -36, 21, 180, 1.5], ['anam45', -16, -36, 9.5, -8, .9],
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

  /* 카테고리에 마우스를 올리면 실제 제품 사진 */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var peek = $('.peek'), pim = $('.peek img');
    $$('.cat a').forEach(function (a) {
      a.addEventListener('pointerenter', function () { var n = a.dataset.img; if (n) { pim.src = 'images/cut/' + n + '.webp'; peek.classList.add('on'); } });
      a.addEventListener('pointermove', function (e) { peek.style.transform = 'translate(' + (e.clientX + 40) + 'px,' + (e.clientY - 60) + 'px)'; });
      a.addEventListener('pointerleave', function () { peek.classList.remove('on'); });
    });
  }

  /* 테이프 문구: 실제 제품 정보만 */
  $$('.tape span').forEach(function (s, i) {
    var t = i ? '65W 고속 충전 · 10000mAh · USB-C 2포트 · 핑거톡 9종 · 1.2M CtoC 케이블 · ' : 'STORY + STRIKE · 강력한 한 방 · 스토릭 있잖아 · ';
    s.textContent = new Array(i ? 6 : 9).join(t);
  });

  /* ---------- 폰꾸 ---------- */
  (function () {
    var phone = $('#phone'), lay = $('.stick'), msg = $('.deco-msg'), items = [], color = '#1D1D1F', MAX = 14, top = 1;
    var src = {}; $$('.deco-tray button').forEach(function (b) { src[b.dataset.tok] = $('img', b); });
    function sync() { phone.classList.toggle('has', items.length > 0); }
    function put(o) { o.el.style.left = o.x + '%'; o.el.style.top = o.y + '%'; o.el.style.width = o.w + '%'; o.el.style.transform = 'translate(-50%,-50%) rotate(' + o.r + 'deg)'; }
    function pop(el) { if (motion && el.animate) el.animate([{ scale: 1.5 }, { scale: .86, offset: .45 }, { scale: 1.08, offset: .7 }, { scale: 1 }], { duration: 380, easing: 'ease-out' }); }
    function drop(o) { items.splice(items.indexOf(o), 1); o.el.remove(); sync(); }
    function add(k, x, y, w, r) {
      if (items.length >= MAX) { msg.textContent = '자리가 없어요. 하나 떼고 붙여 주세요.'; return; }
      var o = { k: k, x: x, y: y, w: w, r: r, el: new Image() };
      o.el.src = src[k].src; o.el.alt = ''; o.el.draggable = false; lay.appendChild(o.el); o.el.style.zIndex = ++top; items.push(o); put(o); sync(); msg.textContent = '';
      var st = null;
      o.el.addEventListener('pointerdown', function (e) { e.preventDefault(); st = { x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, mv: false }; o.el.setPointerCapture(e.pointerId); o.el.style.zIndex = ++top; items.push(items.splice(items.indexOf(o), 1)[0]); });
      o.el.addEventListener('pointermove', function (e) {
        if (!st) return; var dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.hypot(dx, dy) > 5) st.mv = true;
        if (!st.mv) return; var a = -5 * Math.PI / 180; // 폰이 5도 기울어 있음
        o.x = st.ox + (dx * Math.cos(a) - dy * Math.sin(a)) / phone.offsetWidth * 100; o.y = st.oy + (dx * Math.sin(a) + dy * Math.cos(a)) / phone.offsetHeight * 100; put(o);
      });
      o.el.addEventListener('pointerup', function () {
        if (!st) return; var mv = st.mv; st = null;
        if (!mv) { o.r += 24; put(o); pop(o.el); return; }
        if (o.x < -6 || o.x > 106 || o.y < -4 || o.y > 104) { drop(o); return; }
        if (Math.hypot(o.x - 50, (o.y - 52) * 2) < 9) { o.x = 50; o.y = 52; put(o); msg.textContent = '찰칵. 딱 붙었다.'; } // 맥세이프 자리
        pop(o.el);
      });
      o.el.addEventListener('pointercancel', function () { st = null; });
      pop(o.el);
    }
    var spots = [[50, 52], [74, 28], [24, 76], [76, 78], [24, 38], [50, 90], [80, 54], [18, 58], [70, 12]];
    function free() {
      var s = spots.filter(function (p) { return !items.some(function (o) { return Math.hypot(o.x - p[0], (o.y - p[1]) * 2) < 20; }); })[0];
      return s || [20 + Math.random() * 60, 32 + Math.random() * 58];
    }
    function clear() { items.slice().forEach(drop); }
    $$('.deco-tray button').forEach(function (b) { b.addEventListener('click', function () { var p = free(), first = !items.length; add(b.dataset.tok, p[0], p[1], first ? 50 : 34, first ? 0 : Math.random() * 40 - 20); }); });
    $$('.deco-colors button').forEach(function (b) { b.addEventListener('click', function () { color = b.dataset.c; phone.style.setProperty('--c', color); $$('.deco-colors button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); }); });
    $('#deco-clear').addEventListener('click', function () { clear(); msg.textContent = ''; });
    $('#deco-rand').addEventListener('click', function () {
      clear(); var ks = Object.keys(src).sort(function () { return Math.random() - .5; }), n = 3 + Math.floor(Math.random() * 4);
      ks.slice(0, n).forEach(function (k, i) { add(k, spots[i][0] + (i ? Math.random() * 8 - 4 : 0), spots[i][1] + (i ? Math.random() * 6 - 3 : 0), i ? 30 + Math.random() * 10 : 50, i ? Math.random() * 50 - 25 : 0); });
      var cs = $$('.deco-colors button'); cs[Math.floor(Math.random() * cs.length)].click();
    });
    /* 1080×1920 이미지로 저장 */
    function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    $('#deco-save').addEventListener('click', function () {
      if (!items.length) { msg.textContent = '아직 아무것도 안 붙였어요. 하나만 골라 봐요.'; return; }
      var cv = document.createElement('canvas'), c = cv.getContext('2d'), W = 1080, H = 1920; cv.width = W; cv.height = H;
      c.fillStyle = '#CDBDE4'; c.fillRect(0, 0, W, H);
      var ph = 1330, pw = ph * 9 / 18.6;
      c.save(); c.translate(W / 2, 880); c.rotate(5 * Math.PI / 180); c.translate(-pw / 2, -ph / 2);
      rr(c, 0, 0, pw, ph, pw * .135); c.fillStyle = color; c.fill(); c.lineWidth = 10; c.strokeStyle = 'rgba(128,128,128,.3)'; c.stroke();
      var s = pw * .42, cx = pw * .06, cy = ph * .03; rr(c, cx, cy, s, s, s * .28); c.fillStyle = 'rgba(128,128,128,.28)'; c.fill();
      [[.28, .28], [.28, .72], [.72, .5]].forEach(function (p) {
        [['#4a4a4e', .19], ['#0b0b0d', .117], ['#34507a', .03]].forEach(function (q) { c.beginPath(); c.arc(cx + s * p[0], cy + s * p[1], s * q[1], 0, 7); c.fillStyle = q[0]; c.fill(); });
      });
      items.forEach(function (o) {
        var im = o.el, w = pw * o.w / 100, h = w * im.naturalHeight / im.naturalWidth;
        c.save(); c.translate(pw * o.x / 100, ph * o.y / 100); c.rotate(o.r * Math.PI / 180); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
      });
      c.restore();
      c.fillStyle = '#151515'; c.textAlign = 'center'; c.font = '84px "Bagel Fat One", sans-serif'; c.fillText('내 폰꾸 어때?', W / 2, 1735);
      c.font = '700 36px Pretendard, sans-serif'; c.fillText('STORIK 맥세이프 핑거톡', W / 2, 1805);
      cv.toBlob(function (bl) {
        var name = 'storik-phone.png', f = window.File ? new File([bl], name, { type: 'image/png' }) : null;
        function dl() { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); msg.textContent = '저장했어요. 스토리에 올려 봐요.'; }
        if (f && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (e.name !== 'AbortError') dl(); });
        else dl();
      }, 'image/png');
    });
    // 처음부터 세 개 붙여 둠
    add('3', 50, 52, 50, 0); add('9', 76, 25, 34, 14); add('6', 26, 80, 40, -12);
  })();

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
    var pn = $('.pct-n'), cnt = { v: 100 };
    var tk = pieces.filter(function (p) { return p.name === 'box65'; })[0].img;
    gsap.timeline()
      .to(tk, { keyframes: { rotation: [0, -3, 4, -5, 5, -6, 0], scale: [1, .98, .97, .95, .94, .92, 1] }, duration: .5, ease: 'none' })
      .to(state, { burst: 1, duration: 1.15, ease: 'expo.out' }, .46)
      .to(copy, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.6)' }, .52)
      .to(cnt, { v: 3, duration: .9, ease: 'power2.out', onStart: function () { pn.textContent = 100; }, onUpdate: function () { pn.textContent = Math.round(cnt.v); } }, .55)
      .to('.pct', { keyframes: { x: [0, -7, 7, -5, 5, 0] }, duration: .35, ease: 'none' }, 1.45);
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

  /* 채팅: 말풍선이 하나씩 */
  gsap.from('.chat li', { scale: 0, autoAlpha: 0, transformOrigin: function (i, el) { return el.classList.contains('me') ? '100% 100%' : '0% 100%'; }, duration: .4, stagger: .42, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.chat', start: 'top 72%' } });

  /* 테이프: 스크롤에 맞춰 반대로 흐름 */
  $$('.tape span').forEach(function (s, i) { gsap.fromTo(s, { xPercent: i ? -32 : 0 }, { xPercent: i ? 0 : -32, ease: 'none', scrollTrigger: { trigger: '.tape', start: 'top bottom', end: 'bottom top', scrub: .3 } }); });

  /* 빨간 화면 아무 데나 누르면 톡이 튀어나옴 */
  $$('.hero-stage, .b2b').forEach(function (z) {
    z.addEventListener('click', function (e) {
      if (e.target.closest('a,button')) return;
      var all = $$('.deco-tray img');
      for (var i = 0; i < 7; i++) (function (i) {
        var im = all[Math.floor(Math.random() * all.length)].cloneNode(), a = i / 7 * 6.28 + Math.random(), d = 110 + Math.random() * 130;
        im.className = 'pop'; document.body.appendChild(im);
        gsap.set(im, { x: e.clientX - 32, y: e.clientY - 32, scale: .2 });
        gsap.to(im, { x: '+=' + Math.cos(a) * d, duration: .9, ease: 'power2.out' });
        gsap.to(im, { y: '+=' + (Math.sin(a) * d - 60), scale: 1, rotation: Math.random() * 240 - 120, duration: .45, ease: 'power3.out' });
        gsap.to(im, { y: '+=' + innerHeight, duration: .8, delay: .45, ease: 'power2.in', onComplete: function () { im.remove(); } });
      })(i);
    });
  });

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

  /* B2B: 흩어졌던 제품이 제자리로 정렬 */
  gsap.utils.toArray('.b2b-art img').forEach(function (el, i) {
    var a = i * 2.4, r = innerWidth * (.22 + (i % 4) * .07);
    gsap.fromTo(el, { xPercent: -50, yPercent: -50, x: Math.cos(a) * r, y: Math.sin(a) * r, rotation: (i % 2 ? 1 : -1) * (35 + i * 5) },
      { x: 0, y: 0, rotation: 0, ease: 'power2.out', scrollTrigger: { trigger: '.b2b', start: 'top 80%', end: function () { return isSmall() ? 'bottom bottom' : 'top 15%'; }, scrub: .5 } });
  });

  var w0 = innerWidth;
  addEventListener('resize', function () {
    if (innerWidth === w0) return; w0 = innerWidth;
    if (small !== isSmall()) { small = isSmall(); buildHero(); }
    bs = boxScale(); ScrollTrigger.refresh();
  });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
