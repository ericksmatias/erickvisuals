/* Animações extras leves (só transform/opacity, uma vez por elemento). */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  var lite = touch || matchMedia('(max-width: 900px)').matches;
  if (reduced) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var once = function (t, start) { return { trigger: t, start: start || 'top 92%', once: true }; };

  // imagens: entram subindo e assentando (celular: só fade)
  $$('.ref-media, .service-img, .about-photo, .map-wrap').forEach(function (b) {
    gsap.from(b, lite ? { autoAlpha: 0, duration: .7, scrollTrigger: once(b) }
      : { autoAlpha: 0, y: 40, scale: .96, duration: 1.1, ease: 'power3.out', scrollTrigger: once(b) });
  });
  // pílulas e linha do tempo em cascata
  [['.client-pill', '.partners-rows'], ['.timeline-item', '.timeline']].forEach(function (p) {
    var it = $$(p[0]); if (!it.length) return;
    gsap.from(it, { y: 30, autoAlpha: 0, duration: .8, stagger: lite ? .04 : .08, ease: 'power3.out', scrollTrigger: once($(p[1]), 'top 88%') });
  });
  $$('.lead, .service-points li, .project-num, .service-num, .bento-num').forEach(function (t) {
    gsap.from(t, { autoAlpha: 0, y: 20, duration: .8, ease: 'power2.out', scrollTrigger: once(t, 'top 94%') });
  });

  if (lite) return; // daqui pra baixo, só desktop

  $$('.stack-word').forEach(function (w, i) {
    gsap.fromTo(w, { xPercent: i % 2 ? 4 : -4 }, { xPercent: i % 2 ? -4 : 4, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.caption-icon').forEach(function (ic) {
    gsap.to(ic, { rotate: 405, ease: 'none', scrollTrigger: { trigger: ic, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.btn, .float-btn, .icon-btn').forEach(function (b) {
    var qx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .25); qy((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', function () { qx(0); qy(0); });
  });
  $$('.skill-card, .counter-card').forEach(function (c) {
    var rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3' });
    gsap.set(c, { transformPerspective: 900 });
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 7); rx(((e.clientY - r.top) / r.height - .5) * -7); });
    c.addEventListener('pointerleave', function () { rx(0); ry(0); });
  });
  var h3 = $('#hero3d');
  if (h3) {
    var qx3 = gsap.quickTo(h3, 'x', { duration: 1.2, ease: 'power3' }), qy3 = gsap.quickTo(h3, 'y', { duration: 1.2, ease: 'power3' });
    addEventListener('pointermove', function (e) { if (scrollY < innerHeight) { qx3((e.clientX / innerWidth - .5) * -24); qy3((e.clientY / innerHeight - .5) * -16); } }, { passive: true });
  }
})();
