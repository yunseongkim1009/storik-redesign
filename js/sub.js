(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var small = innerWidth <= 820;

  /* 접수 완료: 핑거톡 9개가 문구 둘레에 자리 잡음 (x, y = 화면 중심에서 %) */
  var ring = small
    ? [[-34, -36], [2, -39], [36, -33], [-38, 27], [38, 25], [-14, 33], [18, 38], [-30, 43], [40, 43]]
    : [[-40, -30], [-17, -37], [11, -38], [37, -30], [43, 4], [35, 34], [8, 39], [-19, 38], [-42, 16]];
  var ty = [].slice.call(document.querySelectorAll('.ty-art img'));
  var place = function (i) { return { x: ring[i][0] * innerWidth / 100, y: ring[i][1] * innerHeight / 100 }; };
  ty.forEach(function (el, i) { var p = place(i); el.style.transform = 'translate(-50%,-50%) translate(' + p.x + 'px,' + p.y + 'px)'; });

  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
      .to('.logo', { keyframes: { y: [0, 14, -8, 5, 0] }, duration: .34, ease: 'none' }, .2)
      .to('.lg-l,.lg-r', { xPercent: 0, rotation: 0, duration: .85, ease: 'elastic.out(1,.55)' }, .42);
    $('.logo').addEventListener('click', function () { strike.restart(); });
  }

  /* 브랜드: 핑거톡이 한 점에서 퍼져 3×3으로 */
  var g = $('.tokgrid');
  if (g) {
    var t = [].slice.call(g.children), off = function (el) {
      return { x: g.clientWidth / 2 - el.offsetLeft - el.offsetWidth / 2, y: g.clientHeight / 2 - el.offsetTop - el.offsetHeight / 2 };
    };
    gsap.from(t, { x: function (i, el) { return off(el).x; }, y: function (i, el) { return off(el).y; }, scale: .4, rotation: function (i) { return (i % 2 ? 1 : -1) * 80; }, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 45%' } });
  }

  /* 회사 소개: 패키지 두 개가 아래에서 솟음 */
  if ($('.ab-art')) gsap.from('.ab-art img', { y: '+=' + innerHeight, rotation: 0, duration: 1, stagger: .12, ease: 'back.out(1.1)', delay: .15 });
  if ($('.ct-dog')) gsap.from('.ct-dog', { scale: 0, rotation: -60, duration: .7, delay: .3, ease: 'back.out(1.8)' });

  gsap.utils.toArray('.photo').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
})();
