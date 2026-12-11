/* AG scroll story: Lenis smooth scroll + GSAP ScrollTrigger + small WebGL shader.
 * Loaded only on the home page, after the intro curtain. Heavy parts run only while the section is visible. */
(function () {
  var sec = document.getElementById('story');
  if (!sec || window.__agStory) return; window.__agStory = 1;
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (reduce) return;                       // static layout stays
  var weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;

  function load(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = function () {}; document.head.appendChild(s); }
  function go() {
    if (window._agcBusy) { window.addEventListener('agc-done', go, { once: true }); return; }
    load('/ag-gsap.min.js?v=1', function () { load('/ag-scrolltrigger.min.js?v=1', function () {
      if (weak) { init(null); } else { load('/ag-lenis.min.js?v=1', function () { init(window.Lenis); }); }
    }); });
  }

  function init(Lenis) {
    var gsap = window.gsap, ST = window.ScrollTrigger; if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    // smooth scroll (desktop wheel only; touch stays native). Never blocks admin/modals: stops while a modal is open.
    var lenis = null;
    if (Lenis && matchMedia('(hover:hover)').matches) {
      try {
        lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 });
        lenis.on('scroll', ST.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
        setInterval(function () { var m = document.querySelector('.modal-overlay.open,.chart-panel.big'); if (m) lenis.stop(); else lenis.start(); }, 400);
      } catch (e) { lenis = null; }
    }

    var steps = sec.querySelectorAll('.st-step'), layers = sec.querySelectorAll('.st-layer'), stack = sec.querySelector('.st-stack'),
        no = sec.querySelector('.st-no b'), bar = sec.querySelector('.st-bar i'), n = steps.length;
    sec.classList.add('st-on');

    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=' + (n * 85) + '%', pin: sec.querySelector('.st-pin'), scrub: .6, anticipatePin: 1,
      onUpdate: function (s) { bar.style.transform = 'scaleX(' + s.progress + ')'; no.textContent = '0' + (Math.min(n, Math.floor(s.progress * n) + 1)); } } });
    // 3D stack: rotate and spread across the whole scroll
    tl.fromTo(stack, { rotateX: 58, rotateZ: -34 }, { rotateX: 22, rotateZ: 12, duration: n }, 0);
    var k = innerWidth < 860 ? .4 : 1;
    layers.forEach(function (l, i) { tl.fromTo(l, { z: i * 6 * k }, { z: (i * 46 - 90) * k, duration: n }, 0); });
    // copy swaps
    steps.forEach(function (s, i) {
      if (i > 0) tl.fromTo(s, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' }, i - .2);
      if (i < n - 1) tl.to(s, { autoAlpha: 0, y: -60, duration: .3, ease: 'power2.in' }, i + .72);
    });
    startShader(ST);
    setTimeout(function () { ST.refresh(); }, 600);
    window.addEventListener('load', function () { ST.refresh(); });
  }

  /* gold flowing background, drawn at low resolution and only while the section is on screen */
  function startShader(ST) {
    var cv = sec.querySelector('.st-bg'), gl; if (!cv) return;
    try { gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) {}
    if (!gl) { cv.style.background = 'radial-gradient(60% 50% at 70% 40%,rgba(245,197,66,.25),transparent 70%)'; return; }
    var vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var fs = 'precision mediump float;uniform vec2 r;uniform float t,p;' +
      'float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}' +
      'float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'void main(){vec2 u=gl_FragCoord.xy/r;u.x*=r.x/r.y;vec2 q=u*2.2+vec2(0.,p*1.5);' +
      'float a=n(q+t*.07),b=n(q*1.9-t*.05+a*1.7),c=n(q*3.1+b*2.2+t*.03);float f=a*.45+b*.35+c*.2;' +
      'float ridge=1.-abs(f*2.-1.);ridge=pow(ridge,4.);' +
      'vec3 col=vec3(.0,.0,.0)+vec3(.96,.77,.26)*ridge*.55+vec3(.4,.28,.03)*f*.35;' +
      'col*=smoothstep(1.4,.1,length(gl_FragCoord.xy/r-vec2(.65,.5)));gl_FragColor=vec4(col,1.);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs); if (!v || !f) return;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uP = gl.getUniformLocation(pr, 'p');
    var sc = .4, on = false, raf = 0, last = 0, prog = 0, t0 = performance.now();
    function size() { var w = Math.max(2, Math.round(cv.clientWidth * sc)), h = Math.max(2, Math.round(cv.clientHeight * sc)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } }
    function frame(now) {
      if (!on) return; raf = requestAnimationFrame(frame);
      if (now - last < 40) return; last = now;      // about 25 fps is plenty for a soft background
      size(); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000); gl.uniform1f(uP, prog);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    var trig = ST.create({ trigger: sec, start: 'top bottom', end: 'bottom top',
      onToggle: function (s) { on = s.isActive; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(frame); },
      onUpdate: function (s) { prog = s.progress; } });
    document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); on = !document.hidden && trig.isActive; if (on) raf = requestAnimationFrame(frame); });
  }

  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
