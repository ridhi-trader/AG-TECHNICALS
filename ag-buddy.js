/* AG Buddy: a small gold AI orb that roams the page, flies next to what you are looking at and says something short.
 * Cheap: one fixed element, transform-only movement, timers (no per-frame loop). Tap it to open the AG Assistant. */
(function () {
  if (window.__agBuddy) return;
  var p = location.pathname.toLowerCase();
  if (/admin|troublepie|secure-view|pay|login|checkout|signup/.test(p)) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  if (SS.get('ag_buddy_off')) return;
  window.__agBuddy = 1;

  // what to say next to what (all about tools / services / education; no tips or signals)
  var STOPS = [
    { sel: '.chart-panel', msg: 'Live chart yahan hai. Apna indicator lagana ho to Pro Chart kholo.' },
    { sel: '#services', msg: 'Tools, courses, websites aur apps. Sab yahin hai.' },
    { sel: '.prod-btn', msg: 'Is card pe click karke andar dekho.' },
    { sel: '.faq-item', msg: 'Koi sawaal? Yahan jawab mil jayega.' },
    { sel: '.disclaimer-box', msg: 'Hum sirf software aur education dete hain. Koi advice nahi.' },
    { sel: 'h2', msg: 'Kuch samajh na aaye to mujhe click karo.' }
  ];
  var QUIPS = [
    'Custom indicator chahiye? Mujhe click karo, batao kaisi lines chahiye.',
    'Main yahin ghoom raha hoon. Kuch bhi pucho!',
    'Website ya tool banwana hai? Bas ek click.'
  ];

  function start() {
    var css = document.createElement('style');
    css.textContent =
      '#ag-buddy{position:fixed;left:0;top:0;width:46px;height:46px;z-index:9000;pointer-events:none;opacity:0;transform:translate3d(-80px,300px,0);transition:transform 1.5s cubic-bezier(.45,.05,.2,1),opacity .6s}' +
      '#ag-buddy.on{opacity:1}' +
      '#ag-buddy .bd{position:absolute;inset:0;pointer-events:auto;cursor:pointer;animation:agBuddyBob 2.8s ease-in-out infinite}' +
      '#ag-buddy svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55)) drop-shadow(0 0 12px rgba(245,197,66,.45))}' +
      '#ag-buddy .ey{transition:transform .12s linear}' +
      '#ag-buddy .bl{animation:agBuddyBlink 5s infinite;transform-origin:center;transform-box:fill-box}' +
      '#ag-buddy .ch{position:absolute;bottom:56px;left:50%;width:max-content;max-width:210px;transform:translateX(-50%) scale(.9);opacity:0;pointer-events:none;background:#0d0d0f;color:#f3f3f3;border:1px solid rgba(245,197,66,.6);border-radius:14px;padding:9px 26px 9px 12px;font:600 12.5px/1.4 Inter,system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.55);transition:opacity .3s,transform .3s}' +
      '#ag-buddy.say .ch{opacity:1;transform:translateX(-50%) scale(1);pointer-events:auto;cursor:pointer}' +
      '#ag-buddy.left .ch{left:0;transform:translateX(0) scale(.9)}#ag-buddy.left.say .ch{transform:translateX(0) scale(1)}' +
      '#ag-buddy.right .ch{left:auto;right:0;transform:translateX(0) scale(.9)}#ag-buddy.right.say .ch{transform:translateX(0) scale(1)}' +
      '#ag-buddy.low .ch{bottom:auto;top:56px}' +
      '#ag-buddy .ch button{position:absolute;top:3px;right:5px;background:none;border:0;color:#b8b3a6;font-size:13px;cursor:pointer;padding:2px 4px}' +
      '#ag-buddy .ch .ac{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}#ag-buddy .ch .ac button{position:static;background:linear-gradient(135deg,#f5c542,#c9960c);color:#1a1204;border-radius:999px;padding:4px 11px;font:800 11px Inter,system-ui,sans-serif;cursor:pointer;border:0}' +
      '#ag-buddy.zz .bl{animation:none;transform:scaleY(.12)}#ag-buddy .zz{position:absolute;left:34px;top:-8px;font:800 13px Inter,sans-serif;color:#f5c542;opacity:0;pointer-events:none}' +
      '#ag-buddy.zz .zz{animation:agBuddyZ 2.4s ease-in infinite}#ag-buddy.zz .bd{animation-duration:5s}' +
      '#ag-buddy.hop .bd{animation:agBuddyHop .5s ease-out}' +
      '#ag-spot{position:fixed;z-index:8999;pointer-events:none;border-radius:18px;box-shadow:0 0 0 9999px rgba(0,0,0,.62),0 0 0 2px rgba(245,197,66,.7);opacity:0;transition:all .6s cubic-bezier(.45,.05,.2,1)}#ag-spot.on{opacity:1}' +
      '.ag-cf{position:fixed;z-index:9001;width:8px;height:8px;border-radius:2px;pointer-events:none;animation:agBuddyCf 1.1s ease-out forwards}' +
      '@keyframes agBuddyZ{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(10px,-22px)}}' +
      '@keyframes agBuddyHop{0%{transform:translateY(0)}40%{transform:translateY(-22px) scale(1.12)}100%{transform:translateY(0)}}' +
      '@keyframes agBuddyCf{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}' +
      '@keyframes agBuddyBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
      '@keyframes agBuddyBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}' +
      '@media(max-width:600px){#ag-buddy{width:38px;height:38px}#ag-buddy .ch{max-width:170px;font-size:12px}}' +
      '@media (prefers-reduced-motion:reduce){#ag-buddy,#ag-buddy .bd,#ag-buddy .bl{animation:none !important;transition:none !important}}';
    document.head.appendChild(css);

    var el = document.createElement('div'); el.id = 'ag-buddy'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="bd" title="AG Assistant"><svg viewBox="0 0 48 48"><defs><radialGradient id="agbG" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f5c542"/><stop offset="1" stop-color="#a97806"/></radialGradient></defs>' +
      '<circle cx="24" cy="25" r="20" fill="url(#agbG)"/><ellipse cx="17" cy="14" rx="7" ry="3.5" fill="#fff" opacity=".35"/>' +
      '<g class="bl"><g class="ey"><circle cx="17.5" cy="25" r="3.6" fill="#1a1204"/><circle cx="30.5" cy="25" r="3.6" fill="#1a1204"/></g></g>' +
      '<path d="M18 33q6 4.5 12 0" stroke="#1a1204" stroke-width="2" fill="none" stroke-linecap="round"/></svg></div>' +
      '<span class="zz">z z</span><div class="ch"><span class="tx"></span><div class="ac"></div><button type="button" aria-label="Close" class="cx">✕</button></div>';
    document.body.appendChild(el);
    var chip = el.querySelector('.ch'), txt = chip.querySelector('.tx'), ac = chip.querySelector('.ac'), eyes = el.querySelector('.ey');
    var sleeping = false, touring = false, gaming = false, lastAct = Date.now();
    var x = -80, y = 300, say = 0, count = 0, timer = 0, on = true;

    function place(nx, ny) {
      var W = innerWidth, H = innerHeight, m = 8, sz = el.offsetWidth || 46;
      nx = Math.max(m, Math.min(W - sz - m, nx)); ny = Math.max(76, Math.min(H - sz - m, ny));
      // keep clear of the assistant button (bottom-right)
      if (nx > W - 110 && ny > H - 130) ny = H - 140;
      x = nx; y = ny; el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
      el.classList.toggle('left', x < 110); el.classList.toggle('right', x > W - 230); el.classList.toggle('low', y < 130);
    }
    function speak(m, ms, acts, force) {
      if (!force && count >= 16) return; count++;
      txt.textContent = m; ac.textContent = '';
      (acts || []).forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.addEventListener('click', function (e) { e.stopPropagation(); a[1](); }); ac.appendChild(b); });
      el.classList.add('say'); clearTimeout(say);
      if (ms !== 0) say = setTimeout(function () { el.classList.remove('say'); }, ms || (acts && acts.length ? 8000 : 5200));
    }
    function hush() { clearTimeout(say); el.classList.remove('say'); }
    function visibleStops() {
      var out = [], H = innerHeight;
      STOPS.forEach(function (s) {
        var n = document.querySelector(s.sel); if (!n) return;
        var r = n.getBoundingClientRect();
        if (r.height > 0 && r.top > 60 && r.top < H - 160 && r.bottom > 120) out.push({ s: s, r: r });
      });
      return out;
    }
    function busy() {
      var a = document.getElementById('ag-ai-panel');
      return sleeping || touring || gaming || document.hidden || (window.agAI && window.agAI.open) || (a && a.classList.contains('ag-open')) ||
        document.querySelector('.modal-overlay.open') || document.querySelector('#ag-nudge.on');
    }
    var lastStop = -1, qi = 0;
    function act() {
      if (!on) return;
      if (!busy()) {
        var vs = visibleStops(), pick = null;
        if (vs.length && Math.random() < .75) { pick = vs[Math.floor(Math.random() * vs.length)]; if (pick.s.sel === lastStop && vs.length > 1) pick = vs[0]; }
        if (pick) {
          lastStop = pick.s.sel; var r = pick.r;
          var nx = r.left > 90 ? r.left - 58 : r.right + 12;
          place(nx, r.top + Math.min(24, r.height / 3));
          setTimeout(function () { if (!busy()) speak(pick.s.msg); }, reduce ? 0 : 1600);
        } else {
          place(Math.random() < .5 ? 14 + Math.random() * 120 : innerWidth - 150 - Math.random() * 120, 110 + Math.random() * (innerHeight - 330));
          if (Math.random() < .5) setTimeout(function () {
            if (busy()) return;
            var r = Math.random();
            if (r < .3) speak('Pakad ke dikhao? Main bhaagunga!', 0, [['Khelo', game]]);
            else if (r < .55) speak('Site ghoomni hai? Main dikhata hoon.', 0, [['Tour karao', tour]]);
            else speak(QUIPS[qi++ % QUIPS.length]);
          }, 1600);
        }
      }
      timer = setTimeout(act, 8000 + Math.random() * 5000);
    }
    var pe = el.querySelector('.bd'), touch = !matchMedia('(hover:hover)').matches;

    /* sleeping: no activity for a while -> eyes close, z z; any movement wakes it */
    function sleep() { if (sleeping || touring || gaming || busy()) return; sleeping = true; hush(); el.classList.add('zz'); }
    function wake() { if (!sleeping) return; sleeping = false; el.classList.remove('zz'); el.classList.add('hop'); setTimeout(function () { el.classList.remove('hop'); }, 600); speak('Oho, jaag gaya!', 3000, null, true); }
    ['mousemove', 'keydown', 'scroll', 'touchstart', 'pointerdown'].forEach(function (ev) { addEventListener(ev, function () { lastAct = Date.now(); if (sleeping) wake(); }, { passive: true }); });
    setInterval(function () { if (!sleeping && !touring && !gaming && Date.now() - lastAct > 45000) sleep(); }, 5000);

    /* tour: spotlight + buddy flies through the main parts of this page */
    var spot = null, tourList = [], tIdx = 0;
    var TOUR = [
      ['.hero', 'Ye AG Technicals hai. Trading ke software tools aur education, ek jagah.'],
      ['.chart-panel', 'Ye live chart hai. Pro Chart me apne indicator bhi laga sakte ho.'],
      ['#services', 'Yahan tools, courses, websites aur apps hain. Kisi card pe click karo.'],
      ['.faq-item', 'Aam sawaal aur jawab yahan milenge.'],
      ['.disclaimer-box', 'Hum sirf software aur education dete hain. Koi advice ya signal nahi.']
    ];
    function spotAt(n) {
      var r = n.getBoundingClientRect(), h = Math.min(r.height, innerHeight - 140);
      spot.style.left = (r.left - 8) + 'px'; spot.style.top = (r.top - 8) + 'px'; spot.style.width = (r.width + 16) + 'px'; spot.style.height = (h + 16) + 'px';
      return r;
    }
    function tourStep() {
      var n = tourList[tIdx]; if (!n) return endTour(true);
      n.n.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () {
        if (!touring) return;
        var r = spotAt(n.n); spot.classList.add('on');
        if (r.left > 70) place(r.left - 58, Math.max(84, r.top + 8)); else place(r.left + 8, Math.max(84, r.top - 52));
        var last = tIdx === tourList.length - 1;
        setTimeout(function () { if (touring) speak(n.m, 0, [[last ? 'Khatam' : 'Aage →', function () { tIdx++; tourStep(); }], ['Band', function () { endTour(false); }]], true); }, reduce ? 0 : 1500);
      }, reduce ? 50 : 750);
    }
    function tour() {
      if (touring) return; hush();
      tourList = []; TOUR.forEach(function (t) { var n = document.querySelector(t[0]); if (n && n.getBoundingClientRect().height > 20) tourList.push({ n: n, m: t[1] }); });
      if (!tourList.length) { speak('Is page pe dikhane ko kuch khaas nahi. Home page pe tour karte hain!', 5000, null, true); return; }
      touring = true; tIdx = 0; spot = document.createElement('div'); spot.id = 'ag-spot'; document.body.appendChild(spot);
      tourStep();
    }
    function endTour(done) {
      if (!touring) return; touring = false; hush();
      if (spot) { spot.classList.remove('on'); var sp = spot; spot = null; setTimeout(function () { sp.remove(); }, 700); }
      if (done) speak('Tour khatam! Kuch pucho to mujhe click karo.', 5000, null, true);
    }
    addEventListener('keydown', function (e) { if (e.key === 'Escape') endTour(false); });
    addEventListener('scroll', function () { if (touring && spot && tourList[tIdx]) spotAt(tourList[tIdx].n); }, { passive: true });

    /* catch-me game: it dodges when the pointer comes close (taps on touch); caught -> confetti */
    var dodges = 0, lastDodge = 0, gameT = 0;
    function dodge() {
      lastDodge = Date.now(); dodges++;
      var W = innerWidth, H = innerHeight;
      place(20 + Math.random() * (W - 110), 100 + Math.random() * (H - 260));
    }
    function confetti() {
      var cx = x + 23, cy = y + 23, cols = ['#f5c542', '#ffe38a', '#c9960c', '#fff', '#e8b84b'];
      for (var i = 0; i < 18; i++) {
        var c = document.createElement('i'); c.className = 'ag-cf'; c.style.left = cx + 'px'; c.style.top = cy + 'px'; c.style.background = cols[i % cols.length];
        c.style.setProperty('--dx', (Math.random() * 180 - 90) + 'px'); c.style.setProperty('--dy', (Math.random() * 170 - 110) + 'px'); c.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
        document.body.appendChild(c); setTimeout((function (n) { return function () { n.remove(); }; })(c), 1200);
      }
    }
    function endGame() { gaming = false; clearTimeout(gameT); el.style.transitionDuration = ''; }
    function caught() {
      endGame(); confetti(); el.classList.add('hop'); setTimeout(function () { el.classList.remove('hop'); }, 600);
      speak('Pakad liya! Shabaash 🎉', 4500, null, true);
    }
    function game() {
      if (gaming || touring) return; hush(); gaming = true; dodges = 0;
      el.style.transitionDuration = '.45s,.6s';
      speak(touch ? 'Mujhe tap karo, pakad ke dikhao!' : 'Pakad ke dikhao! Mouse paas laoge to main bhaagunga.', 3800, null, true);
      gameT = setTimeout(function () { if (gaming) { endGame(); speak('Main jeet gaya! Phir khelte hain?', 4500, [['Khelo', game]], true); } }, 28000);
    }
    addEventListener('pointermove', function (e) {
      if (!gaming || touch || dodges >= 5 || Date.now() - lastDodge < 650) return;
      if (Math.hypot(e.clientX - (x + 23), e.clientY - (y + 23)) < 95) dodge();
    }, { passive: true });
    window.agBuddyTour = tour; window.agBuddyGame = game;

    pe.addEventListener('click', function () {
      if (sleeping) { wake(); return; }
      if (gaming) { if (touch && dodges < 2) { dodge(); return; } caught(); return; }
      if (touring) return;
      try { if (window.agAI && !window.agAI.open) window.agAI.toggle(); } catch (e) {} el.classList.remove('say');
    });
    chip.addEventListener('click', function (e) {
      if (e.target.classList.contains('cx')) { e.stopPropagation(); on = false; clearTimeout(timer); endTour(false); endGame(); SS.set('ag_buddy_off', '1'); el.classList.remove('on', 'say'); setTimeout(function () { el.remove(); }, 700); return; }
      if (e.target.tagName === 'BUTTON' || touring || gaming) return;
      try { if (window.agAI && !window.agAI.open) window.agAI.toggle(); } catch (err) {}
      el.classList.remove('say');
    });
    // eyes follow the pointer (mouse only, throttled)
    if (matchMedia('(hover:hover)').matches && !reduce) {
      var raf = 0, mx = 0, my = 0;
      addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY; if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0;
          var cx = x + 23, cy = y + 25, dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(2.6, d / 60);
          eyes.style.transform = 'translate(' + (dx / d * k).toFixed(2) + 'px,' + (dy / d * k).toFixed(2) + 'px)';
        });
      }, { passive: true });
    }
    addEventListener('resize', function () { place(x, y); });
    // arrive: fly in from the left edge
    place(4, innerHeight * .62); el.classList.add('on');
    setTimeout(function () { speak('Hi! Main AG Buddy. Kuch pucho to mujhe click karo.', 0, [['Tour karao', tour], ['Khelo', game]], true); setTimeout(function () { if (!touring && !gaming) hush(); }, 9000); }, 1800);
    timer = setTimeout(act, 9000);
  }

  function go() {
    if (window._agcBusy) { addEventListener('agc-done', function () { setTimeout(start, 1500); }, { once: true }); return; }
    setTimeout(start, 4000);
  }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
