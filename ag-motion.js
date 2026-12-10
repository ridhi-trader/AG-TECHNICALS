/* AG Motion: scroll reveal, progress bar, nav shadow, button feedback. Safe: content never stays hidden. */
(function(){
  if (window.__agMotion) return; window.__agMotion = 1;
  var p = location.pathname;
  if (/admin|troublepie|secure-view/.test(p)) return;
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}

  // inject css
  var st = document.createElement('style');
  st.textContent =
  '.ag-rv{opacity:0}' +
  '.ag-in{animation:agRise .75s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:var(--agd,0s)}' +
  '@keyframes agRise{from{opacity:0;transform:translateY(34px) scale(.97)}to{opacity:1;transform:none}}' +
  '#ag-prog{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#c9960c,#f5c542,#fff3b0);z-index:99998;pointer-events:none;will-change:transform}' +
  'nav.ag-scrolled{box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
  'button,.btn-cta,.btn-login,a[class*="btn"]{transition:transform .18s ease,box-shadow .25s ease,background .25s ease,border-color .25s ease}' +
  'button:active,.btn-cta:active,.btn-login:active,a[class*="btn"]:active{transform:scale(.96)!important}' +
  '.btn-cta{position:relative;overflow:hidden}' +
  '.btn-cta::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);animation:agShine 4.5s ease-in-out infinite}' +
  '@keyframes agShine{0%,70%{left:-60%}100%{left:130%}}' +
  '.ag-ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.45);transform:scale(0);animation:agRip .6s ease-out forwards;pointer-events:none}' +
  '@keyframes agRip{to{transform:scale(4);opacity:0}}' +
  '.hero h1 span,.hero h1 em,.hero h1 b{background:linear-gradient(100deg,#c9960c 0%,#ffe27a 40%,#fff6c8 50%,#ffe27a 60%,#c9960c 100%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:agShimmer 5s linear infinite}' +
  '@keyframes agShimmer{to{background-position:-220% center}}' +
  '.hero-badge{animation:agFloat 4.5s ease-in-out infinite}' +
  '@keyframes agFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
  '.sec-title,.sec-h{position:relative}' +
  '.sec-title::after,.sec-h::after{content:"";display:block;height:3px;width:0;margin-top:10px;border-radius:3px;background:linear-gradient(90deg,#c9960c,#f5c542);transition:width .9s cubic-bezier(.2,.7,.2,1) .25s}' +
  '.sec-title.ag-line::after,.sec-h.ag-line::after{width:64px}' +
  '#ag-glow{position:fixed;left:0;top:0;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;background:radial-gradient(circle,rgba(245,197,66,.14),transparent 62%);pointer-events:none;z-index:1;opacity:0;transition:opacity .4s;will-change:transform}' +
  '#ag-fab-left button,#ag-assistant-btn,[id*="assistant"] button{animation:agPulse 3.2s ease-in-out infinite}' +
  '@keyframes agPulse{0%,100%{filter:drop-shadow(0 0 0 rgba(245,197,66,0))}50%{filter:drop-shadow(0 0 10px rgba(245,197,66,.55))}}' +
  '.prod-btn,.wd-card,.hl-card{animation:agBob 6s ease-in-out infinite}' +
  '.prod-btn:nth-child(2n),.wd-card:nth-child(2n),.hl-card:nth-child(2n){animation-delay:-2s}.prod-btn:nth-child(3n),.wd-card:nth-child(3n),.hl-card:nth-child(3n){animation-delay:-4s}' +
  '.prod-btn:hover,.wd-card:hover,.hl-card:hover{animation-play-state:paused}' +
  '@keyframes agBob{0%,100%{translate:0 0}50%{translate:0 -5px}}' +
  'body.ag-pg{animation:agPg .55s ease both}@keyframes agPg{from{opacity:0}to{opacity:1}}' +
  'body.ag-leave{opacity:0;transition:opacity .22s ease}' +
  '@media (prefers-reduced-motion:reduce){.ag-rv{opacity:1}.ag-in,.btn-cta::after,.hero h1 span,.hero h1 em,.hero h1 b,.hero-badge,#ag-fab-left button,.prod-btn,.wd-card,.hl-card,body.ag-pg{animation:none}}';
  document.head.appendChild(st);

  var SEL = '.prod-btn,.wd-card,.hl-card,.ab-card,.pr-card,.feat-card,.guide-card,.article-card,.ind-card,.fit-card,.lp-card,.profile-card,.stat,.st,.ab-stat,.ab-do,.widget,.sec-title,.sec-sub,.cta-band,.hero-badge,.news-card,.card,.pk,.opt,.demo';
  var io = null, seen = new WeakSet();

  function reveal(el){
    el.classList.remove('ag-rv'); el.classList.add('ag-in');
    el.addEventListener('animationend', function(){ el.classList.remove('ag-in'); el.style.removeProperty('--agd'); }, {once:true});
  }
  function arm(root){
    if (reduce) return;
    var list = (root||document).querySelectorAll(SEL);
    var groups = new Map();
    for (var i=0;i<list.length;i++){
      var el = list[i];
      if (seen.has(el)) continue; seen.add(el);
      if (el.closest('nav,#agc,.modal,[class*="modal"]')) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;
      var par = el.parentElement, idx = groups.get(par) || 0; groups.set(par, idx+1);
      el.style.setProperty('--agd', Math.min(idx,6)*0.07 + 's');
      el.classList.add('ag-rv');
      io.observe(el);
    }
  }
  function start(){
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ io.unobserve(e.target); reveal(e.target); } });
    }, {threshold:0.08, rootMargin:'0px 0px -6% 0px'});
    arm(document);
    // pick up cards that JS renders later
    var t = null;
    new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){ arm(document); }, 120); })
      .observe(document.body, {childList:true, subtree:true});
    // safety: nothing may stay hidden
    setTimeout(function(){ document.querySelectorAll('.ag-rv').forEach(function(el){ var r=el.getBoundingClientRect(); if (r.top < innerHeight) { io.unobserve(el); reveal(el); } }); }, 3000);
    setTimeout(function(){ document.querySelectorAll('.ag-rv').forEach(function(el){ el.classList.remove('ag-rv'); }); }, 12000);
  }

  function go(){
    if (window._agcBusy) { window.addEventListener('agc-done', start, {once:true}); setTimeout(start, 7000); }
    else start();
  }

  // progress bar + nav shadow
  var bar = document.createElement('div'); bar.id = 'ag-prog';
  function onScroll(){
    var d = document.documentElement, h = d.scrollHeight - d.clientHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, (window.pageYOffset||d.scrollTop) / h) : 0) + ')';
    var n = document.querySelector('nav'); if (n) n.classList.toggle('ag-scrolled', (window.pageYOffset||d.scrollTop) > 12);
  }
  var tick = false;
  window.addEventListener('scroll', function(){ if (!tick){ tick = true; requestAnimationFrame(function(){ tick = false; onScroll(); }); } }, {passive:true});

  // button ripple
  document.addEventListener('pointerdown', function(e){
    var b = e.target.closest && e.target.closest('.btn-cta,.btn-login,.pay-btn,button.primary');
    if (!b) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 0.6;
    var c = document.createElement('span'); c.className = 'ag-ripple';
    c.style.cssText = 'width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden'; b.appendChild(c); setTimeout(function(){ c.remove(); }, 650);
  }, {passive:true});


  // underline draw for section titles when revealed
  var lineIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('ag-line'); lineIO.unobserve(e.target); } }); }, {threshold:0.6}) : null;
  function lines(){ if (!lineIO) return; document.querySelectorAll('.sec-title,.sec-h').forEach(function(t){ if (!t.__l){ t.__l = 1; lineIO.observe(t); } }); }
  setTimeout(lines, 800); setInterval(lines, 3000);

  // desktop only: soft gold glow follows the cursor + magnetic gold buttons + hero parallax
  var fine = false; try { fine = matchMedia('(hover:hover) and (pointer:fine)').matches; } catch(e){}
  if (fine && !reduce) {
    var g = document.createElement('div'); g.id = 'ag-glow'; document.body.appendChild(g);
    var gx = 0, gy = 0, gr = 0;
    document.addEventListener('pointermove', function(e){
      gx = e.clientX; gy = e.clientY; g.style.opacity = 1;
      if (!gr) gr = requestAnimationFrame(function(){ gr = 0; g.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; });
      var m = e.target.closest && e.target.closest('.btn-cta,.btn-gold,.hero .btn');
      document.querySelectorAll('.ag-mag').forEach(function(x){ if (x !== m) { x.style.transform = ''; x.classList.remove('ag-mag'); } });
      if (m) { var r = m.getBoundingClientRect(); m.classList.add('ag-mag');
        m.style.transform = 'translate(' + ((e.clientX - r.left - r.width/2) * .18) + 'px,' + ((e.clientY - r.top - r.height/2) * .28) + 'px)'; }
    }, {passive:true});
    document.addEventListener('mouseleave', function(){ g.style.opacity = 0; });
    var hc = null;
    window.addEventListener('scroll', function(){
      hc = hc || document.getElementById('heroCanvas') || document.getElementById('bgAnim'); if (!hc) return;
      var y = window.pageYOffset; if (y < 900) hc.style.transform = 'translate3d(0,' + (y * 0.18) + 'px,0)';
    }, {passive:true});
  }


  // count-up for stat numbers like 9+ when they scroll into view
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, m = /^(\d+)(.*)$/.exec(el.textContent.trim()); if (!m) return;
      var to = parseInt(m[1], 10), suf = m[2], t0 = performance.now(), dur = 1200;
      (function f(n){ var k = Math.min(1, (n - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        el.textContent = v + suf; if (k < 1) requestAnimationFrame(f); })(t0);
    }); }, {threshold:0.6});
    var cnt = function(){ document.querySelectorAll('.ab-stat b,[data-count]').forEach(function(el){ if (!el.__c && /^\d+/.test(el.textContent.trim())) { el.__c = 1; cio.observe(el); } }); };
    setTimeout(cnt, 800); setInterval(cnt, 3000);
  }

  // smooth page fade between internal pages
  if (!reduce) {
    if (!/^\/(index(\.html)?)?$/.test(p)) document.body && document.body.classList.add('ag-pg');
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank' || a.hasAttribute('download')) return;
      var h = a.getAttribute('href') || '';
      if (!h || h.charAt(0) === '#' || /^(mailto:|tel:|javascript:|https?:|\/\/)/i.test(h)) return;
      var u; try { u = new URL(a.href, location.href); } catch(x){ return; }
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); document.body.classList.add('ag-leave');
      setTimeout(function(){ location.href = u.href; }, 200); setTimeout(function(){ document.body.classList.remove('ag-leave'); }, 3000);
    });
    window.addEventListener('pageshow', function(ev){ if (ev.persisted) document.body.classList.remove('ag-leave'); });
  }

  function init(){ document.body.appendChild(bar); onScroll(); go(); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
