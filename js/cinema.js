/* =========================================================
   Camada cinematográfica (GSAP). Carrega depois do main.js.
   ========================================================= */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  try { run(); } catch (e) { /* o site continua funcionando sem a camada */ console.warn('cinema:', e); }

  function run() {
    var reducedOS = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var touch = matchMedia('(hover: none), (pointer: coarse)').matches;
    var lite = touch || reducedOS || matchMedia('(max-width: 900px)').matches;
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
    var body = document.body;
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

    /* ---------- overlays ---------- */
    var grain = el('div', 'cin-grain'), grade = el('div', 'cin-grade'), vig = el('div', 'cin-vignette');
    var dust = el('canvas', 'cin-dust'), spot = el('div', 'cin-spot'), leak = el('div', 'cin-leak');
    var barT = el('div', 'cin-bar t'), barB = el('div', 'cin-bar b');
    [grain, grade, spot, dust, vig, leak, barT, barB].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); body.appendChild(n); });

    /* grão: 4 quadros de ruído trocando ~12x por segundo */
    (function () {
      var frames = [], c = document.createElement('canvas'), S = 160; c.width = c.height = S;
      var x = c.getContext('2d'), id = x.createImageData(S, S);
      for (var f = 0; f < 4; f++) {
        for (var i = 0; i < id.data.length; i += 4) { var v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
        x.putImageData(id, 0, 0); frames.push('url(' + c.toDataURL('image/png') + ')');
      }
      var k = 0; grain.style.backgroundImage = frames[0];
      if (reducedOS) return;
      setInterval(function () {
        if (document.hidden) return;
        k = (k + 1) % frames.length; grain.style.backgroundImage = frames[k];
        grain.style.transform = 'translate(' + ((Math.random() * 6 - 3) | 0) + 'px,' + ((Math.random() * 6 - 3) | 0) + 'px)';
      }, 85);
    })();

    /* poeira de luz (partículas douradas em profundidade) */
    (function () {
      if (reducedOS) return;
      var ctx = dust.getContext('2d'), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), P = [], N = lite ? 22 : 56, on = true;
      function size() { W = dust.width = innerWidth * dpr; H = dust.height = innerHeight * dpr; }
      size(); addEventListener('resize', size);
      for (var i = 0; i < N; i++) P.push({ x: Math.random(), y: Math.random(), z: Math.random(), s: Math.random() * 6.28 });
      var sv = 0; ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { sv = s.getVelocity(); } });
      gsap.ticker.add(function (t) {
        if (!on || document.hidden) return;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < N; i++) {
          var p = P[i], d = .25 + p.z * .75;
          p.y -= (.00006 + p.z * .00018) - sv * 1.2e-7 * d; p.x += Math.sin(t * .4 + p.s) * .00006 * d;
          if (p.y < -.02) p.y = 1.02; if (p.y > 1.02) p.y = -.02; if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
          var r = (.7 + p.z * 2.4) * dpr, a = (.18 + p.z * .5) * (.6 + .4 * Math.sin(t * 1.3 + p.s));
          var g = ctx.createRadialGradient(p.x * W, p.y * H, 0, p.x * W, p.y * H, r * 3);
          g.addColorStop(0, 'rgba(255,225,170,' + a + ')'); g.addColorStop(1, 'rgba(255,170,80,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, r * 3, 0, 6.283); ctx.fill();
        }
      });
      document.addEventListener('visibilitychange', function () { on = !document.hidden; });
    })();

    /* luz do projetor + parallax do hero no mouse */
    if (!touch) {
      var sx = innerWidth / 2, sy = innerHeight * .4, tx = sx, ty = sy, px = 0, py = 0;
      addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; });
      var h3 = $('#hero3d'), hb = $('.hero-blobs'), qx3 = h3 && gsap.quickTo(h3, 'x', { duration: 1.2, ease: 'power3' }), qy3 = h3 && gsap.quickTo(h3, 'y', { duration: 1.2, ease: 'power3' });
      var qbx = hb && gsap.quickTo(hb, 'x', { duration: 1.8, ease: 'power3' }), qby = hb && gsap.quickTo(hb, 'y', { duration: 1.8, ease: 'power3' });
      gsap.ticker.add(function () {
        sx += (tx - sx) * .08; sy += (ty - sy) * .08;
        spot.style.setProperty('--sx', sx + 'px'); spot.style.setProperty('--sy', sy + 'px');
        if (scrollY < innerHeight * 1.1) { if (qx3) { qx3(px * -26); qy3(py * -18); } if (qbx) { qbx(px * 50); qby(py * 36); } }
      });
    }

    /* ---------- abertura: letterbox + flare ---------- */
    var pl = $('#preloader');
    if (pl && !reducedOS) {
      var cnt = el('div', 'cin-count', '<span>3</span><span>2</span><span>1</span>');
      pl.appendChild(el('div', 'cin-cross')); pl.appendChild(el('div', 'cin-ring')); pl.appendChild(el('div', 'cin-sweep')); pl.appendChild(cnt);
      var n = $$('span', cnt), tl0 = gsap.timeline();
      n.forEach(function (s, i) { tl0.fromTo(s, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: .2, ease: 'power2.out' }, i * .73).to(s, { autoAlpha: 0, scale: .9, duration: .25 }, i * .73 + .46); });
    }
    gsap.set([barT, barB], { height: reducedOS ? 'var(--lb)' : '50vh' });
    var opened = false;
    function openBars() {
      if (opened) return; opened = true;
      gsap.to([barT, barB], { height: getComputedStyle(document.documentElement).getPropertyValue('--lb') || '5.2vh', duration: 2, ease: 'expo.inOut', delay: .15, onComplete: function () { gsap.set([barT, barB], { clearProps: 'height' }); } });
      var fl = document.createElement('div'); fl.className = 'cin-flare'; var hero = $('#hero');
      var hw = $$('.hero-title .wi'); if (hw.length && !reducedOS) gsap.fromTo(hw, { filter: 'blur(16px)' }, { filter: 'blur(0px)', duration: 1.6, stagger: .07, delay: .35, ease: 'power2.out', clearProps: 'filter' });
      if (hero && !lite) { hero.appendChild(fl); gsap.fromTo(fl, { xPercent: -110, autoAlpha: 1, scaleY: 1 }, { xPercent: 110, duration: 1.7, ease: 'power2.inOut', delay: .9, onComplete: function () { fl.remove(); } }); }
    }
    if (!body.classList.contains('is-loading')) openBars();
    else new MutationObserver(function (m, o) { if (!body.classList.contains('is-loading')) { o.disconnect(); openBars(); } }).observe(body, { attributes: true, attributeFilter: ['class'] });
    setTimeout(openBars, 4500); // garantia

    /* ---------- capítulos ---------- */
    var CH = [
      ['#hero', 'Prólogo', ''], ['#clientes', 'I', 'Clientes & trabalhos'], ['#sobre', 'II', 'Sobre'], ['#projetos', 'III', 'Projetos'],
      ['#referencias', 'IV', 'Referências'], ['#servicos', 'V', 'O que faço'], ['#stack', 'VI', 'Stack'], ['#manifesto', 'VII', 'Manifesto'],
      ['#faq', 'VIII', 'Perguntas'], ['#localizacao', 'IX', 'Localização'], ['#contato', 'Epílogo', 'Contato']
    ];
    var card = el('div', 'cin-chapter'), shade = el('div', 'cin-ch-shade');
    card.innerHTML = '<span class="cin-ch-kicker">Capítulo</span><span class="cin-ch-num"></span><span class="cin-ch-rule"></span><span class="cin-ch-title"></span>';
    card.setAttribute('aria-hidden', 'true'); body.appendChild(shade); body.appendChild(card);
    var kick = $('.cin-ch-kicker', card), num = $('.cin-ch-num', card), ttl = $('.cin-ch-title', card), rule = $('.cin-ch-rule', card);
    var tc = el('div', 'cin-tc', '<i></i><span id="cinTc">00:00:00:00</span><b id="cinCh">PRÓLOGO</b>'), prog = el('div', 'cin-prog');
    tc.setAttribute('aria-hidden', 'true'); body.appendChild(tc); body.appendChild(prog);
    var tcEl = $('#cinTc'), chEl = $('#cinCh'), cur = '', chTl = null, chT = null, seen = {};

    function playChapter(c) {
      if (reducedOS || body.classList.contains('menu-open') || c[0] === '#hero') return;
      var first = !seen[c[0]]; seen[c[0]] = 1;
      var epi = c[1] === 'Epílogo';
      kick.textContent = epi ? '' : 'Capítulo'; num.textContent = epi ? 'Fim' : c[1]; ttl.textContent = c[2];
      if (chTl) chTl.kill();
      chTl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: function () { gsap.set([card, shade], { autoAlpha: 0 }); } });
      chTl.set([card, shade], { autoAlpha: 0 })
        .to(shade, { autoAlpha: 1, duration: .35, ease: 'power2.out' }, 0)
        .to([barT, barB], { height: '12vh', duration: .6, ease: 'power3.inOut' }, 0)
        .fromTo(leak, { xPercent: 0, autoAlpha: 0 }, { xPercent: 330, autoAlpha: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
        .to(leak, { autoAlpha: 0, duration: .3 }, 1)
        .set(card, { autoAlpha: 1 }, .15)
        .fromTo(kick, { autoAlpha: 0, letterSpacing: '1.2em' }, { autoAlpha: 1, letterSpacing: '.5em', duration: 1 }, .15)
        .fromTo(num, { autoAlpha: 0, scale: 1.18, filter: 'blur(14px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: .9 }, .2)
        .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: .8 }, .45)
        .fromTo(ttl, { autoAlpha: 0, y: 24, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .8 }, .5)
        .to([card, shade], { autoAlpha: 0, duration: .55, ease: 'power2.in' }, first ? 1.9 : 1.25)
        .to([barT, barB], { height: getComputedStyle(document.documentElement).getPropertyValue('--lb') || '5.2vh', duration: .8, ease: 'power3.inOut', clearProps: 'height' }, first ? 1.9 : 1.25);
    }
    CH.forEach(function (c) {
      var sec = $(c[0]); if (!sec) return;
      function enter() { cur = c[0]; chEl.textContent = (c[1] === 'Prólogo' || c[1] === 'Epílogo' ? c[1] : c[1] + ' · ' + c[2]).toUpperCase(); clearTimeout(chT); chT = setTimeout(function () { if (cur === c[0]) playChapter(c); }, 380); }
      ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onEnter: enter, onEnterBack: enter });
    });

    /* timecode + barra de progresso (o "filme" tem 1h48) */
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (s) {
        var p = s.progress, sec = p * 6480, h = (sec / 3600) | 0, m = ((sec % 3600) / 60) | 0, ss = (sec % 60) | 0, f = ((sec % 1) * 24) | 0;
        var z = function (v) { return v < 10 ? '0' + v : v; };
        tcEl.textContent = z(h) + ':' + z(m) + ':' + z(ss) + ':' + z(f); prog.style.transform = 'scaleX(' + p + ')';
      }
    });

    if (reducedOS) return;

    /* ---------- revelações: cada bloco "revelado" como plano de câmera ---------- */
    // títulos: foco de lente (desfoque -> nítido) sobre a subida de palavras
    $$('[data-anim="title"]').forEach(function (h) {
      var w = $$('.wi', h); if (!w.length) return;
      gsap.fromTo(w, { filter: 'blur(14px)', opacity: 0 }, { filter: 'blur(0px)', opacity: 1, duration: 1.2, stagger: .06, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    // imagens: cortina (clip-path) + puxada de foco
    var imgBoxes = $$('.project-card-image, .ref-media, .service-img, .about-photo, .map-wrap');
    imgBoxes.forEach(function (b) {
      gsap.fromTo(b, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.5, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
      var im = $('img', b);
      if (im && !lite) gsap.fromTo(im, { scale: 1.28, filter: 'blur(12px)' }, { scale: 1, filter: 'blur(0px)', duration: 1.8, ease: 'power3.out', clearProps: 'filter', scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
    });
    // visor de câmera nas capas dos projetos
    $$('.project-card-image').forEach(function (b) {
      gsap.fromTo(b, { '--vf': 0 }, { '--vf': 1, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 80%', end: 'bottom 30%', toggleActions: 'play reverse play reverse' } });
    });
    // pílulas de clientes e cards de skills: entram em cascata com perspectiva
    [['.client-pill', '.partners-rows'], ['.timeline-item', '.timeline']].forEach(function (p) {
      var items = $$(p[0]); if (!items.length) return;
      gsap.from(items, { rotateX: 35, y: 50, autoAlpha: 0, transformPerspective: 900, duration: 1.1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: p[1], start: 'top 85%', once: true } });
    });
    // texto de apoio e chips: pequenas entradas
    $$('.lead, .service-points li').forEach(function (t) {
      gsap.from(t, { autoAlpha: 0, y: 18, duration: .9, ease: 'power2.out', scrollTrigger: { trigger: t, start: 'top 94%', once: true } });
    });
    // números grandes dos projetos e serviços: descem do alto com foco
    $$('.project-num, .service-num, .bento-num').forEach(function (t) {
      gsap.from(t, { autoAlpha: 0, y: -30, filter: 'blur(10px)', duration: 1, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 92%', once: true } });
    });
    // faixa grande e palavras da stack: deslizam com o scroll, alternando o sentido
    $$('.stack-word').forEach(function (w, i) {
      gsap.fromTo(w, { xPercent: i % 2 ? 6 : -6 }, { xPercent: i % 2 ? -6 : 6, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: .8 } });
    });
    // velocidade do scroll deforma a faixa grande (como obturador de câmera)
    var bt = $('.big-ticker');
    if (bt) { var skew = gsap.quickTo(bt, 'skewX', { duration: .5, ease: 'power3' }); ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { skew(gsap.utils.clamp(-8, 8, s.getVelocity() / -260)); } }); }
    // rótulos de seção: o ícone gira com o scroll
    $$('.caption-icon').forEach(function (ic) { gsap.to(ic, { rotate: 405, ease: 'none', scrollTrigger: { trigger: ic, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    // pino do mapa pulsa
    var pin = $('.map-pin'); if (pin) gsap.fromTo(pin, { scale: 1 }, { scale: 1.25, duration: .9, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%' });

    /* ---------- interação (desktop) ---------- */
    if (!touch) {
      $$('.btn, .float-btn, .menu-btn, .nav-logo, .icon-btn').forEach(function (b) {
        var qx = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' });
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .28); qy((e.clientY - r.top - r.height / 2) * .35); });
        b.addEventListener('pointerleave', function () { qx(0); qy(0); });
      });
      $$('.skill-card, .project-card-image, .counter-card, .ref-tile').forEach(function (c) {
        var rx = gsap.quickTo(c, 'rotationX', { duration: .7, ease: 'power3' }), ry = gsap.quickTo(c, 'rotationY', { duration: .7, ease: 'power3' });
        gsap.set(c, { transformPerspective: 900 });
        c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 8); rx(((e.clientY - r.top) / r.height - .5) * -8); });
        c.addEventListener('pointerleave', function () { rx(0); ry(0); });
      });
    }
    setTimeout(function () { ScrollTrigger.refresh(); }, 800);
  }
})();
