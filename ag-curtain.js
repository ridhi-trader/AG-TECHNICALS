/* AG welcome curtain: black-gold silk drapes show "Welcome to AG Technicals", then part and remove themselves (about 2.8 s).
   Home page only, once per browser session. Skipped for "reduce motion". */
(function () {
  try {
    if (location.pathname !== '/' && !/^\/index(\.html)?$/.test(location.pathname)) return;
    if (sessionStorage.getItem('ag_curtain')) return;
    sessionStorage.setItem('ag_curtain', '1');
  } catch (e) {}
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var css = '' +
  '#agc{position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:all;background:transparent}' +
  '#agc .p{position:absolute;top:0;bottom:0;width:50.5%;will-change:transform;' +
    'background:' +
      'linear-gradient(180deg,rgba(255,226,140,.20),rgba(0,0,0,0) 38%,rgba(0,0,0,.55) 100%),' +
      'repeating-linear-gradient(90deg,#070502 0,#1b1405 2.2%,#4a380d 4.4%,#8a6a14 5.6%,#4a380d 6.8%,#1b1405 9%,#070502 11.5%);' +
    'box-shadow:0 0 60px rgba(0,0,0,.9)}' +
  '#agc .l{left:0;transform-origin:left center;border-right:3px solid #f5c542;animation:agcL 1.15s cubic-bezier(.77,0,.18,1) 1.75s forwards}' +
  '#agc .r{right:0;transform-origin:right center;border-left:3px solid #f5c542;animation:agcR 1.15s cubic-bezier(.77,0,.18,1) 1.75s forwards}' +
  '#agc .p::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0,rgba(255,255,255,.07) 1.2%,rgba(255,255,255,0) 2.6%);mix-blend-mode:screen;animation:agcS 3s ease-in-out}' +
  '#agc .t{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 16px;animation:agcT 1.9s ease 0s forwards;opacity:0}' +
  '#agc .t small{letter-spacing:.5em;font:600 clamp(11px,1.6vw,16px)/1 Inter,system-ui,sans-serif;color:#f5e3a1;text-transform:uppercase;margin-bottom:14px}' +
  '#agc .t b{font:800 clamp(30px,7vw,84px)/1.05 "Space Grotesk",Inter,system-ui,sans-serif;letter-spacing:.02em;color:#f5c542;text-shadow:0 0 28px rgba(245,197,66,.55),0 2px 0 #7a5a08}' +
  '#agc .t i{display:block;width:min(260px,50vw);height:2px;margin-top:20px;background:linear-gradient(90deg,transparent,#f5c542,transparent)}' +
  '@keyframes agcL{to{transform:translateX(-102%) skewX(3deg)}}' +
  '@keyframes agcR{to{transform:translateX(102%) skewX(-3deg)}}' +
  '@keyframes agcT{0%{opacity:0;transform:translateY(10px) scale(.98)}22%{opacity:1;transform:none}78%{opacity:1}100%{opacity:0;transform:scale(1.04)}}' +
  '@keyframes agcS{0%{transform:translateX(0)}100%{transform:translateX(7%)}}';

  var st = document.createElement('style'); st.textContent = css;
  var box = document.createElement('div'); box.id = 'agc'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="p l"></div><div class="p r"></div><div class="t"><small>Welcome to</small><b>AG TECHNICALS</b><i></i></div>';
  (document.head || document.documentElement).appendChild(st);
  (document.body || document.documentElement).appendChild(box);
  box.addEventListener('click', function () { box.remove(); });   // tap to skip
  setTimeout(function () { box.style.pointerEvents = 'none'; }, 1800);
  setTimeout(function () { if (box.parentNode) box.remove(); if (st.parentNode) st.remove(); }, 3000);
})();
