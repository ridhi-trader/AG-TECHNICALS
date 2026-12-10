/* AG 3D layer (Clay and Pro themes, home page, desktop only):
   1) soft 3D tilt + moving highlight on cards while the mouse is over them
   2) a real 3D scene in the hero: gold and bronze clay candlesticks that float and follow the mouse (Three.js, self-hosted)
   Loads after the welcome curtain, pauses when off-screen or in a hidden tab, and skips itself on phones, touch devices,
   data-saver mode and browsers without WebGL. */
(function () {
  var D = document, R = D.documentElement;
  if (/troublepie|admin|secure-view/i.test(location.pathname)) return;
  function themeOn() { var t = R.getAttribute('data-theme'); return t === 'clay' || t === 'pro'; }
  var fine = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 1) card tilt ---------- */
  if (fine && !reduce) {
    var SEL = '.prod-btn,.wd-card,.hl-card,.ab-card,.pr-card,.feat-card,.guide-card';
    var cur = null, raf = 0, last = null;
    var release = function (el) { el.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1),box-shadow .3s'; el.style.transform = ''; };
    var tick = function () {
      raf = 0; if (!cur || !last) return;
      var r = cur.getBoundingClientRect(), px = (last.clientX - r.left) / r.width, py = (last.clientY - r.top) / r.height;
      cur.style.transition = 'transform .12s ease-out,box-shadow .25s';
      cur.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 9).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 11).toFixed(2) + 'deg) translateY(-8px) scale(1.03)';
      cur.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); cur.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    };
    D.addEventListener('pointermove', function (e) {
      if (!themeOn()) return;
      var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (cur && cur !== el) { release(cur); cur = null; }
      if (!el) return;
      cur = el; last = e; if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    D.addEventListener('mouseleave', function () { if (cur) { release(cur); cur = null; } });
  }

  /* ---------- 2) hero 3D scene ---------- */
  var started = false, hero = null, cv = null;
  function start() {
    if (started || !themeOn() || !fine || reduce) return;
    if (innerWidth < 900) return;
    if (navigator.connection && navigator.connection.saveData) return;
    hero = D.querySelector('.hero'); if (!hero) return;
    started = true;
    var s = D.createElement('script'); s.src = '/three.min.js?v=1'; s.async = true;
    s.onload = build; D.head.appendChild(s);
  }

  function build() {
    var T = window.THREE; if (!T) return;
    cv = D.createElement('canvas'); cv.id = 'ag3d'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0;transition:opacity 1.4s ease';
    hero.insertBefore(cv, hero.firstChild);
    var rd;
    try { rd = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); }
    catch (e) { cv.remove(); return; }
    rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); rd.setClearColor(0x000000, 0);

    var sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1.8, 0.1, 100); cam.position.set(0, 0, 16);
    sc.add(new T.HemisphereLight(0xfff2cc, 0x2a1d05, 0.62));
    var key = new T.DirectionalLight(0xfff0c8, 0.95); key.position.set(-6, 8, 9); sc.add(key);
    var fill = new T.DirectionalLight(0xf5c542, 0.55); fill.position.set(7, -3, 5); sc.add(fill);

    var gold = new T.MeshStandardMaterial({ color: 0xe6b72f, roughness: 0.6, metalness: 0.08 });
    var bronze = new T.MeshStandardMaterial({ color: 0x9c6f0e, roughness: 0.62, metalness: 0.08 });
    var grp = new T.Group(); sc.add(grp);
    var items = [];

    /* rounded box: a normal box whose edges are softened (clay look) */
    function rbox(w, h, d, r) {
      var g = new T.BoxGeometry(w, h, d, 6, 6, 6), pos = g.attributes.position, nor = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
      var hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
      for (var i = 0; i < pos.count; i++) {
        v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
        c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
        v.sub(c); if (v.lengthSq() === 0) v.set(0, 1, 0); v.normalize();
        nor.setXYZ(i, v.x, v.y, v.z); pos.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
      }
      return g;
    }
    function candle(nx, ny, z, len, bull, tilt) {
      var g = new T.Group(), mat = bull ? gold : bronze;
      var up = 0.35 + Math.random() * 0.5, dn = 0.25 + Math.random() * 0.4;
      var wick = new T.Mesh(rbox(0.09, len + up + dn, 0.09, 0.035), mat);
      wick.position.y = (up - dn) / 2;
      var body = new T.Mesh(rbox(0.5, len, 0.5, 0.1), mat);
      g.add(wick); g.add(body); g.rotation.z = tilt || 0;
      grp.add(g); items.push({ g: g, nx: nx, ny: ny, z: z, ph: Math.random() * 6.28, amp: 0.08 + Math.random() * 0.1, tilt: tilt || 0 });
    }
    // a rising chart along the bottom of the hero (real candlesticks: bodies of different height, some bull some bear)
    var pat = [0, 1, 1, 0, 1, 1, 0, 1, 1, 1];
    for (var i = 0; i < pat.length; i++) {
      candle(-0.50 + i * 0.058, -0.93 + i * 0.012 + (i % 3) * 0.02, (i % 2 ? -1.2 : 0.8), 0.45 + ((i * 37) % 13) / 12, !!pat[i], 0);
    }
    // a few small candles drifting in the empty corners
    candle(-0.97, 0.80, -4, 0.8, true, 0.12);
    candle(-0.58, 0.88, -5, 0.7, false, -0.1);
    candle(0.03, 0.62, -3, 1.0, true, 0.08);
    candle(0.04, -0.22, -4, 0.8, false, -0.1);
    candle(0.98, 0.86, -4, 0.8, true, 0.1);

    function place() {
      var w = hero.clientWidth || 1280, h = hero.clientHeight || 700;
      rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      var th = Math.tan(cam.fov * Math.PI / 360);
      items.forEach(function (it) {
        var d = 16 - it.z, hh = th * d, hw = hh * cam.aspect;
        it.x = it.nx * hw; it.y = it.ny * hh; it.g.position.set(it.x, it.y, it.z);
      });
    }
    place();
    if (window.ResizeObserver) new ResizeObserver(place).observe(hero); else addEventListener('resize', place);

    var mx = 0, my = 0, tx = 0, ty = 0, visible = true, lastT = 0, t0 = performance.now();
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || D.hidden || !themeOn()) { cv.style.display = themeOn() ? '' : 'none'; return; }
      cv.style.display = '';
      if (now - lastT < 33) return; lastT = now;                      // about 30 fps is enough and keeps weak PCs smooth
      var t = (now - t0) / 1000;
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      grp.rotation.y = mx * 0.22; grp.rotation.x = my * 0.10;
      items.forEach(function (it, i) {
        it.g.position.y = it.y + Math.sin(t * 0.8 + it.ph) * it.amp;
        it.g.rotation.z = it.tilt + Math.sin(t * 0.5 + it.ph) * 0.04;
        it.g.rotation.y = Math.sin(t * 0.35 + it.ph) * 0.5;
      });
      rd.render(sc, cam);
      if (cv.style.opacity === '0') cv.style.opacity = '1';
    }
    requestAnimationFrame(frame);
  }

  function boot() {
    function go() { if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 }); else setTimeout(start, 600); }
    if (window._agcBusy) window.addEventListener('agc-done', go, { once: true }); else go();
    new MutationObserver(function () { if (!started) start(); }).observe(R, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
