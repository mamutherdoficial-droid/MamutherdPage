/* Mamut Herd — comportamiento del sitio. Sin dependencias. */
(function () {
  'use strict';

  /* Menú en celular */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    };
    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });
  }

  /* De cría a mamut: el mamut crece con el scroll.
     Solo se activa si la persona no pidió reducir el movimiento y la pantalla tiene alto suficiente. */
  var grow = document.querySelector('.grow');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (grow && !calm.matches && window.innerHeight >= 520 && window.CSS && CSS.supports('opacity', 'clamp(0, 1, 1)')) {
    var levels = grow.querySelectorAll('.level');
    var members = grow.querySelectorAll('.grow__member');
    var current = -1;
    var ticking = false;
    grow.classList.add('is-scrolly');

    var update = function () {
      ticking = false;
      var rect = grow.getBoundingClientRect();
      var travel = rect.height - window.innerHeight;
      var p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1;
      grow.style.setProperty('--p', p.toFixed(4));
      var idx = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
      if (idx !== current) {
        current = idx;
        levels.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
        members.forEach(function (el, i) { el.classList.toggle('is-on', i === idx); });
      }
    };
    var request = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  /* Página de marca: copiar el código de un color */
  document.querySelectorAll('.swatch[data-hex]').forEach(function (sw) {
    var hint = sw.querySelector('.swatch__hint');
    var idle = hint ? hint.textContent : '';
    sw.addEventListener('click', function () {
      var hex = sw.getAttribute('data-hex');
      var done = function (ok) {
        if (!hint) return;
        hint.textContent = ok ? 'Copiado' : 'Cópialo a mano: ' + hex;
        window.setTimeout(function () { hint.textContent = idle; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  });

  /* Imágenes externas (Higgsfield): si no cargan, se quitan y queda el fondo de diseño. */
  document.querySelectorAll('img.ext-img').forEach(function (img) {
    var drop = function () { img.remove(); };
    if (img.complete && img.naturalWidth === 0) drop(); else img.addEventListener('error', drop);
  });

  /* Efectos de los logos: corren solo mientras se ven (.is-on). */
  var calmFx = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fx = document.querySelectorAll('.raster__logo, [data-fx]');
  if (fx.length) {
    if ('IntersectionObserver' in window) {
      var fxObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.target.classList.toggle('is-on', e.isIntersecting); });
      });
      fx.forEach(function (el) { fxObs.observe(el); });
    } else {
      fx.forEach(function (el) { el.classList.add('is-on'); });
    }
  }

  /* Nef: el punto del círculo es un ojo. Sigue el puntero; si nadie lo mueve, mira
     a su alrededor y parpadea de vez en cuando. */
  var pupil = document.querySelector('.nef-pupil');
  if (pupil && !calmFx) {
    var eyeStage = pupil.closest('.pcard__stage');
    var ring = pupil.previousElementSibling;
    var R = 14, cur = { x: 0, y: 0 }, goal = { x: 0, y: 0 }, lastPointer = -1e9, nextLook = 0, blinkAt = 0, raf = 0;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !eyeStage.classList.contains('is-on')) return;
      var b = ring.getBoundingClientRect();
      var dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      var d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * R / d;
      goal.x = dx * k; goal.y = dy * k; lastPointer = performance.now();
    }, { passive: true });
    var tick = function (now) {
      if (!eyeStage.classList.contains('is-on')) { raf = 0; return; }
      if (now - lastPointer > 2500 && now > nextLook) {
        var a = Math.random() * Math.PI * 2, m = Math.random() < 0.3 ? 0 : R * (0.6 + Math.random() * 0.4);
        goal.x = Math.cos(a) * m; goal.y = Math.sin(a) * m; nextLook = now + 900 + Math.random() * 1700;
      }
      if (!blinkAt) blinkAt = now + 2500 + Math.random() * 3000;
      var sy = 1;
      if (now > blinkAt) { var t = (now - blinkAt) / 160; sy = t < 1 ? Math.max(0.1, Math.abs(1 - 2 * t)) : 1; if (t >= 1) blinkAt = now + 2500 + Math.random() * 3500; }
      cur.x += (goal.x - cur.x) * 0.12; cur.y += (goal.y - cur.y) * 0.12;
      pupil.style.transform = 'translate(' + cur.x.toFixed(2) + 'px,' + cur.y.toFixed(2) + 'px) scaleY(' + sy.toFixed(2) + ')';
      raf = requestAnimationFrame(tick);
    };
    new MutationObserver(function () {
      if (eyeStage.classList.contains('is-on') && !raf) raf = requestAnimationFrame(tick);
    }).observe(eyeStage, { attributes: true, attributeFilter: ['class'] });
  }

  /* Orime: el modelo 3D se carga solo cuando la tarjeta está por verse. La foto
     queda debajo como respaldo (sin WebGL, o si se pidió reducir el movimiento). */
  var o3 = document.querySelector('[data-orime3d]');
  var hasGL = function () { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } };
  if (o3 && !calmFx && 'IntersectionObserver' in window && hasGL()) {
    var load = function (src) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); };
    var o3Obs = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      o3Obs.disconnect();
      load('assets/js/vendor/three.r128.min.js').then(function () { return load('assets/js/orime3d.js'); }).then(function () {
        var cv = document.createElement('canvas');
        cv.className = 'orime3d__cv';
        cv.setAttribute('aria-label', 'Modelo 3D de ORIME 01: arrastra para girarlo');
        cv.setAttribute('role', 'img');
        o3.insertBefore(cv, o3.firstChild);
        window.startOrime3D(cv);
        requestAnimationFrame(function () { requestAnimationFrame(function () { o3.classList.add('is-3d'); }); });
      }).catch(function () {
        var cv = o3.querySelector('canvas'); if (cv) cv.remove();
      });
    }, { rootMargin: '300px 0px' });
    o3Obs.observe(o3);
  }

  /* Menú: resalta la sección que se está viendo. */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (id) byId[id] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = byId[e.target.id]; if (!a) return;
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-current'); l.removeAttribute('aria-current'); });
          a.classList.add('is-current'); a.setAttribute('aria-current', 'location');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }
})();
