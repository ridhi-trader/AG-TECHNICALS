/* AG Technicals — shared site footer
 *
 * One place to edit the footer links for the whole site.
 *  - Pages that already have a ".f-links" row (index.html) just get the extra links appended.
 *  - Pages with a <footer> but no links row (gold-dossier) get a links row added inside it.
 *  - Every other page gets a standard footer appended to <body>.
 *
 * nginx injects this script into every HTML response (see nginx.conf, sub_filter), so brand-new
 * pages and products get the footer automatically. The guard below makes double loading harmless.
 */
(function () {
  /* Anonymous visit count (no name, no IP). Skipped for admin pages and when the browser says Do Not Track. */
  try {
    if (!window.__agVisitSent && !/troublepie|\/admin/i.test(location.pathname) && navigator.doNotTrack !== '1') {
      window.__agVisitSent = true;
      var vid = '';
      try { vid = localStorage.getItem('ag_vid') || ''; if (!vid) { vid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('ag_vid', vid); } } catch (e) {}
      fetch('/api/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ p: location.pathname, r: document.referrer || '', v: vid }) }).catch(function () {});
    }
  } catch (e) {}
  if (window.__agFooterLoaded) return;
  window.__agFooterLoaded = true;

  // Skip pages shown inside an iframe (e.g. guides opened in the education modal) and admin pages.
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var path = (location.pathname || '').toLowerCase();
  if (/(^|\/)(admin|troublepie-[a-z0-9]+)(\.html)?$/.test(path)) return;

  // Rewards side tab: a small gold tab on the left edge that opens the spin wheel in a side panel.
  (function () {
    if (/(^|\/)(rewards|user-login)(\.html)?$/.test(path)) return;
    function mount() {
      if (document.getElementById('ag-rw-tab')) return;
      var st = document.createElement('style');
      st.textContent =
        '#ag-rw-tab{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:99980;background:linear-gradient(135deg,#f5c542,#c9960c);color:#000;border:none;border-radius:0 12px 12px 0;padding:14px 8px;font:700 12px/1 "Space Grotesk",Inter,sans-serif;letter-spacing:1px;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.5);writing-mode:vertical-rl;text-orientation:mixed}' +
        '#ag-rw-tab:hover{padding-left:12px}' +
        '#ag-rw-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:100000;display:none}' +
        '#ag-rw-ov.on{display:block}' +
        '#ag-rw-pn{position:fixed;left:0;top:0;bottom:0;width:min(440px,100vw);background:#0a0a0b;border-right:1px solid #c9960c;z-index:100001;transform:translateX(-105%);transition:transform .28s ease;display:flex;flex-direction:column}' +
        '#ag-rw-pn.on{transform:none}' +
        '#ag-rw-hd{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #262626;color:#f5c542;font:700 15px "Space Grotesk",Inter,sans-serif}' +
        '#ag-rw-x{background:none;border:none;color:#fff;font-size:24px;cursor:pointer;line-height:1}' +
        '#ag-rw-fr{flex:1;width:100%;border:0;background:#000}';
      document.head.appendChild(st);
      var tab = document.createElement('button');
      tab.id = 'ag-rw-tab'; tab.className = 'ag-keep'; tab.type = 'button';
      tab.setAttribute('aria-label', 'Open daily rewards'); tab.textContent = '🎁 Rewards';
      var ov = document.createElement('div'); ov.id = 'ag-rw-ov'; ov.className = 'ag-keep';
      var pn = document.createElement('div'); pn.id = 'ag-rw-pn'; pn.className = 'ag-keep';
      pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Daily rewards');
      pn.innerHTML = '<div id="ag-rw-hd"><span>🎁 Daily Rewards</span><button id="ag-rw-x" type="button" aria-label="Close">×</button></div>';
      var fr = null;
      function open() {
        if (!fr) { fr = document.createElement('iframe'); fr.id = 'ag-rw-fr'; fr.title = 'Daily rewards'; fr.src = '/rewards?embed=1'; pn.appendChild(fr); }
        pn.classList.add('on'); ov.classList.add('on');
      }
      function close() { pn.classList.remove('on'); ov.classList.remove('on'); }
      tab.addEventListener('click', open);
      ov.addEventListener('click', close);
      pn.querySelector('#ag-rw-x').addEventListener('click', close);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      document.body.appendChild(ov); document.body.appendChild(pn); document.body.appendChild(tab);
    }
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  })();

  // "Back To Site" goes back to the page the visitor came from (inside this site), not always Home.
  // If there is no earlier page on this site (opened directly, from Google, from a new tab) or the earlier
  // page was the login page, the link works as before and opens Home.
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (!(a.id === 'ag-back-site' || /back to (the )?(site|ag)/i.test(a.textContent || ''))) return;
    var prev;
    try { prev = new URL(document.referrer); } catch (x) { return; }
    if (prev.origin !== location.origin) return;
    if (prev.pathname === location.pathname) return;
    if (/(^|\/)(user-login|login)(\.html)?$/i.test(prev.pathname)) return;
    if (history.length < 2) return;
    e.preventDefault();
    history.back();
  }, true);

  // "Back To Site" on every inner page: if a page has no back link of its own, add a small pill.
  // (Pages that already have one — nav link — are left alone so there is never a duplicate.)
  function addBackLink() {
    if (onHomePath) return;
    var links = document.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      if (/back to (the )?(site|ag)/i.test(links[i].textContent || '')) return;
    }
    var a = document.createElement('a');
    a.href = '/';
    a.id = 'ag-back-site';
    a.textContent = '\u2190 Back To Site';
    a.setAttribute('style', 'position:fixed;left:16px;bottom:16px;z-index:9998;padding:8px 14px;background:rgba(13,13,15,0.92);' +
      'border:1px solid rgba(245,197,66,0.35);border-radius:10px;color:#f5c542;font:600 13px Inter,sans-serif;text-decoration:none;');
    document.body.appendChild(a);
  }
  var onHomePath = /(^|\/)(index)?(\.html)?$/.test(path) || path === '';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBackLink);
  else addBackLink();

  var SUPPORT_EMAIL = 'support@agtechnicals.com';
  var onHome = /(^|\/)(index)?(\.html)?$/.test(path) || path === '';

  // WhatsApp / Telegram come from the same admin-editable 'contact' list that ag-contact.js uses.
  var CONTACT_DEFAULT = [
    { name: 'WhatsApp', url: 'https://wa.me/917357032456' },
    { name: 'Telegram', url: 'https://t.me/AG_Technical_fx' },
    { name: 'Instagram', url: 'https://instagram.com/ag_technicals' },
    { name: 'X (Twitter)', url: 'https://x.com/Agtechnicals23' },
    { name: 'Threads', url: 'https://www.threads.com/@ag_technicals' },
    { name: 'Facebook', url: 'https://www.facebook.com/share/18dJqQsGwa/' }
  ];
  function contactUrl(name) {
    var list = CONTACT_DEFAULT;
    try { var saved = JSON.parse(localStorage.getItem('contact')); if (saved && saved.length) list = saved; } catch (e) {}
    for (var i = 0; i < list.length; i++) {
      if ((list[i].name || '').toLowerCase().indexOf(name.toLowerCase()) > -1 && list[i].url && !list[i].hidden) return list[i].url;
    }
    for (var j = 0; j < CONTACT_DEFAULT.length; j++) {
      if (CONTACT_DEFAULT[j].name === name) return CONTACT_DEFAULT[j].url;
    }
    return '';
  }

  var LINKS = [
    { label: 'Privacy Policy',   href: 'privacy-policy' },
    { label: 'Terms Of Service', href: 'terms' },
    { label: 'Contact Us',       href: onHome ? '#contact' : '/#contact' },
    { label: 'Risk Disclaimer',  href: 'risk-disclaimer' },
    { label: 'Pricing',          href: 'pricing' },
    { label: 'Web & Software',   href: 'web-development' },
    { label: 'Trader Tools',     href: 'trader-tools' },
    { label: 'Calculators',      href: 'calculators' },
    { label: 'Pay Directly',     href: 'pay' },
    { label: 'Refund Policy',    href: 'refund-policy' },
    { label: 'Support',          href: 'mailto:' + SUPPORT_EMAIL, id: 'ag-footer-support' },
    { label: 'WhatsApp',         href: contactUrl('WhatsApp'), ext: true },
    { label: 'Telegram',         href: contactUrl('Telegram'), ext: true },
    { label: 'Instagram',        href: contactUrl('Instagram'), ext: true },
    { label: 'X (Twitter)',      href: contactUrl('X (Twitter)'), ext: true },
    { label: 'Threads',          href: contactUrl('Threads'), ext: true },
    { label: 'Facebook',         href: contactUrl('Facebook'), ext: true }
  ].filter(function (l) { return l.href; });

  function addStyle() {
    if (document.getElementById('ag-footer-style')) return;
    var css =
      '#ag-site-footer{background:#000;border-top:1px solid #262626;padding:28px 48px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;font-family:Inter,sans-serif;}' +
      '#ag-site-footer .ag-f-copy{font-size:12px;color:#bdbdbd;}' +
      '.ag-f-links{display:flex;gap:20px;flex-wrap:wrap;}' +
      '.ag-f-links a,.f-links a#ag-footer-support{font-size:12px;color:#bdbdbd;text-decoration:none;transition:color .2s;}' +
      '.ag-f-links a:hover,.f-links a#ag-footer-support:hover{color:#f5c542;}' +
      /* keep the last row clear of the floating AI assistant bubble (bottom-right) */
      'footer,#ag-site-footer{padding-bottom:96px !important;}' +
      '.jd{font-style:normal;position:relative;}.jd::after{content:\'\';position:absolute;left:.34em;top:-.12em;width:.17em;height:.17em;border-radius:50%;background:#f5c542;box-shadow:0 0 6px rgba(245,197,66,.9);}' +
      '@media(max-width:900px){#ag-site-footer{padding:24px 20px;padding-bottom:96px !important;}}';
    var s = document.createElement('style');
    s.id = 'ag-footer-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  // Support opens the site AI assistant chat (mailto does nothing on PCs without a mail app). Falls back to the email link.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a#ag-footer-support') : null;
    if (!a || !window.agAI) return;
    e.preventDefault();
    if (!window.agAI.open) window.agAI.toggle();
  });

  (function(){ function rm(){ ['ag-theme-btn','ag-theme-pop'].forEach(function(i){ var e=document.getElementById(i); if(e) e.remove(); }); document.documentElement.setAttribute('data-theme','clay'); } rm(); setTimeout(rm,600); setTimeout(rm,2500); try{localStorage.removeItem('ag_theme3');localStorage.removeItem('ag_theme2');localStorage.removeItem('ag_theme');}catch(e){} })();
  (function(){ if (window.__agBuddy || document.getElementById('ag-buddy-js')) return; var s=document.createElement('script'); s.id='ag-buddy-js'; s.src='/ag-buddy.js?v=7'; s.async=true; document.body.appendChild(s); })();
  (function(){ if (window.__agMotion || document.getElementById('ag-motion-js')) return; var s=document.createElement('script'); s.id='ag-motion-js'; s.src='/ag-motion.js?v=9'; s.async=true; document.body.appendChild(s); })();
  (function(){ if (window.__agThemeLoaded || document.getElementById('ag-theme-js')) return; var s=document.createElement('script'); s.id='ag-theme-js'; s.src='/ag-theme.js?v=9'; s.async=true; document.head.appendChild(s); })();
  // Language switcher (all pages). Separate file so it can be changed without touching the footer.
  (function(){ if (window.__agLangLoaded || document.getElementById('ag-lang-js')) return; var s=document.createElement('script'); s.id='ag-lang-js'; s.src='/ag-lang.js?v=2'; s.async=true; document.head.appendChild(s); })();

  function makeLink(l) {
    var a = document.createElement('a');
    a.href = l.href;
    a.textContent = l.label;
    if (l.id) a.id = l.id;
    if (l.ext) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }

  function build() {
    if (document.getElementById('ag-footer-support')) return;
    addStyle();

    // 1) Existing links row (index.html): append only what is missing.
    var row = document.querySelector('footer .f-links, .f-links');
    if (row) {
      LINKS.forEach(function (l) {
        var present = Array.prototype.some.call(row.querySelectorAll('a'), function (a) {
          return (a.getAttribute('href') || '').toLowerCase() === l.href.toLowerCase() ||
                 a.textContent.trim().toLowerCase() === l.label.toLowerCase();
        });
        if (!present) row.appendChild(makeLink(l));
      });
      return;
    }

    // 2) A footer exists but has no links row: add one inside it.
    var existing = document.querySelector('footer');
    var holder = document.createElement('div');
    holder.className = 'ag-f-links';
    LINKS.forEach(function (l) { holder.appendChild(makeLink(l)); });
    if (existing) {
      holder.style.marginTop = '12px';
      holder.style.justifyContent = 'center';
      existing.appendChild(holder);
      return;
    }

    // 3) No footer at all: add the standard one.
    var f = document.createElement('footer');
    f.id = 'ag-site-footer';
    var copy = document.createElement('div');
    copy.className = 'ag-f-copy';
    copy.textContent = '© ' + new Date().getFullYear() + ' AG Technicals. All rights reserved.';
    f.appendChild(copy);
    f.appendChild(holder);

    // Pages whose <body> is a side-by-side flex/grid layout (guide pages with a sidebar) would
    // squeeze the content if the footer became another column, so put it inside the content area.
    var host = document.body;
    var bs = getComputedStyle(document.body);
    var sideBySide = (bs.display === 'flex' || bs.display === 'inline-flex') && bs.flexDirection.indexOf('column') !== 0;
    if (sideBySide || bs.display === 'grid') {
      host = document.querySelector('#main, .main, main, #content, .content');
      if (!host) return; // unknown layout: better no footer than a broken page
    }
    host.appendChild(f);
  }

  // One-line disclosure under the links on every page.
  function addDisclaimer() {
    if (document.getElementById('ag-footer-disc')) return;
    var a = document.getElementById('ag-footer-support');
    var host = a && (a.closest('footer') || a.parentNode);
    if (!host) return;
    var d = document.createElement('div');
    d.id = 'ag-footer-disc';
    d.style.cssText = 'flex-basis:100%;width:100%;margin-top:14px;font-size:11px;line-height:1.5;color:#8a8a8a;text-align:center;';
    d.textContent = 'AG Technicals is a software and education service provider — we supply tools and learning content only. Nothing here is investment advice or a recommendation to buy or sell. We do not give tips, signals or advice, and we do not handle customer funds. Trading involves substantial risk of loss.';
    host.appendChild(d);
    var tm = document.createElement('div');
    tm.id = 'ag-footer-tm';
    tm.style.cssText = 'flex-basis:100%;width:100%;margin-top:8px;font-size:11px;color:#8a8a8a;text-align:center;';
    tm.textContent = '\u00a9 ' + new Date().getFullYear() + ' AG Technicals\u2122. All rights reserved. Copying or reselling our content or software without written permission is not allowed.';
    host.appendChild(tm);
    // "Powered by JAJOT" credit line, same on every page.
    if (!document.getElementById('ag-footer-pw')) {
      var pw = document.createElement('div');
      pw.id = 'ag-footer-pw';
      pw.style.cssText = 'flex-basis:100%;width:100%;margin-top:16px;text-align:center;';
      pw.innerHTML = '<a href="https://jajot.in/about/" target="_blank" rel="noopener" title="About JAJOT" style="text-decoration:none;display:inline-flex;align-items:center;gap:10px;padding:12px 30px;border-radius:99px;border:1.5px solid rgba(245,197,66,.55);background:linear-gradient(135deg,rgba(245,197,66,.18),rgba(245,197,66,.05));box-shadow:0 0 22px rgba(245,197,66,.22);font:600 15px Inter,sans-serif;letter-spacing:.8px;color:#e5e5e5;text-transform:uppercase;">Powered by <b style="font:900 32px Inter,sans-serif;letter-spacing:3px;background:linear-gradient(135deg,#ffe08a,#f5c542 50%,#c9960c);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:#f5c542;"><i class="jd">J</i>A<i class="jd">J</i>OT</b></a>';
      host.appendChild(pw);
    }
  }

  function run() { build(); addDisclaimer(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

/* Referral link: ?ref=AGU-XXXXXX (the member's User ID) is remembered and applied at checkout / signup */
(function(){
  try{
    var m=(location.search||'').match(/[?&]ref=([A-Za-z0-9-]{4,24})/);
    if(!m) return;
    var c=m[1].toUpperCase(); if(c.indexOf('REF-')!==0&&c.indexOf('AGU-')!==0) return;
    localStorage.setItem('ag_ref',c);
    function toast(){
      var d=document.createElement('div');
      d.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#111;border:1px solid #f5c542;color:#f5c542;padding:14px 20px;border-radius:12px;font:600 15px Inter,sans-serif;max-width:92%;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.6)';
      d.textContent='Referral code '+c+' saved. You get 10% off your first purchase.';
      document.body.appendChild(d); setTimeout(function(){ d.remove(); },6000);
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',toast); else toast();
  }catch(e){}
})();
