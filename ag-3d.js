/* AG 3D layer (Clay and Pro themes, desktop mouse only): soft 3D tilt and a moving highlight on cards while the mouse is over them. */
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
})();
