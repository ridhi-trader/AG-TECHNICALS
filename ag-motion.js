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
  '@media (prefers-reduced-motion:reduce){.ag-rv{opacity:1}.ag-in,.btn-cta::after{animation:none}}';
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

  function init(){ document.body.appendChild(bar); onScroll(); go(); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
