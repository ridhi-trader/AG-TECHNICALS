/* AG welcome curtain (about 5 s: closed 3.4 s, opens 1.3 s). Curved tied-back drapes, scalloped valance, tiny candles floating on it. Shows on every open and every refresh of the home page.: a real-looking gold-black silk curtain (WebGL shader: pleats, soft light, silk sheen).
   Shows "Welcome to AG Technicals", then the drapes gather to the sides and the whole thing removes itself (~3 s).
   Falls back to a CSS curtain without WebGL. */
(function () {
  try {
    if (location.pathname !== '/' && !/^\/index(\.html)?$/.test(location.pathname)) return;
  } catch (e) {}
  
  var OPEN_AT = 3.4, OPEN_DUR = 1.3, END_AT = 4.95;

  window._agcBusy = true;
  function agcFree() { if (!window._agcBusy) return; window._agcBusy = false; try { window.dispatchEvent(new Event('agc-done')); } catch (e) {} }
  setTimeout(agcFree, 9000);

  var css = '#agc{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:transparent}' +
  '#agc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
  '#agc .cc{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;animation:agcFd .9s ease 3.2s forwards}' +
  '#agc .cc i{position:absolute;bottom:-60px;display:block;animation:agcUp var(--d) linear var(--dl) infinite}' +
  '#agc .cc b{display:block;position:relative;width:var(--w);height:var(--h);border-radius:999px;background:radial-gradient(circle at 34% 26%,#e9fff0,var(--c) 52%,var(--k));box-shadow:0 0 14px var(--g),inset -2px -3px 5px rgba(0,0,0,.4);animation:agcSw var(--sd) ease-in-out var(--dl) infinite alternate}' +
  '#agc .cc b::before{content:"";position:absolute;left:50%;top:-45%;bottom:-45%;width:2px;margin-left:-1px;background:var(--c);border-radius:2px;z-index:-1;opacity:.85}' +
  '@keyframes agcUp{from{transform:translateY(0)}to{transform:translateY(-118vh)}}' +
  '@keyframes agcSw{from{transform:translateX(-14px) rotate(-14deg)}to{transform:translateX(14px) rotate(14deg)}}' +
  '@keyframes agcFd{to{opacity:0}}' +
  '#agc .t{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 16px;opacity:0;animation:agcT 3.3s ease forwards}' +
  '#agc .t small{letter-spacing:.5em;font:600 clamp(11px,1.6vw,16px)/1 Inter,system-ui,sans-serif;color:#f5e3a1;text-transform:uppercase;margin-bottom:14px;text-shadow:0 2px 12px #000}' +
  '#agc .t b{font:800 clamp(30px,7vw,84px)/1.05 "Space Grotesk",Inter,system-ui,sans-serif;letter-spacing:.02em;color:#f7cf52;text-shadow:0 0 30px rgba(245,197,66,.6),0 3px 0 #6b4d06,0 10px 30px #000}' +
  '#agc .t i{display:block;width:min(260px,50vw);height:2px;margin-top:20px;background:linear-gradient(90deg,transparent,#f5c542,transparent)}' +
  '@keyframes agcT{0%{opacity:0;transform:translateY(10px) scale(.98)}20%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:scale(1.04)}}' +
  '#agc.out{opacity:0;transition:opacity .35s ease}';

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
  'precision highp float;uniform vec2 res;uniform float t,p;',
  // fold height field over fabric coords: u across (0 outer edge .. 1 leading edge), v down (0 bottom .. 1 top rod)
  'float H(float u,float v){',
  '  float amp=mix(1.15,.55,v);',                                   // folds flare wider toward the bottom, tight at the rod
  '  float ph=u*6.2831*4.6+.9*sin(u*2.4+v*1.9)+.8*sin(u*3.1+1.7+v*.8)+.45*sin(u*7.3+v*2.3)+.5*sin(v*2.2+t*.7+u*1.3)*(.4+p);',
  '  float h=sin(ph)+.16*sin(ph*2.1+1.1)+.02*sin(ph*5.3+v*3.);',
  '  return amp*h;}',
  'void main(){',
  '  vec2 q=gl_FragCoord.xy/res;float x=q.x,v=q.y;',
  '  float cv=2.*v-1.;float e=mix(.52,.075,p)+p*.30*cv*cv+sin(p*3.1416)*.07*(1.-cv*cv)+(1.-p)*.012*sin(v*7.+t*.6);e=max(e,.02);',   // tied-back curve: pulled in at the middle, flaring at top and bottom
  '  float vb=.905-.032*abs(sin(x*15.708));',                      // scalloped valance (swag) across the top
  '  if(v>vb){float ph2=x*6.2831*13.;float nx2=-cos(ph2)*.42+.2*sin(x*31.+v*9.);vec3 n2=normalize(vec3(nx2,-.25,1.));',
  '    float dd=max(dot(n2,normalize(vec3(-.35,.55,.75))),0.);float sp2=pow(max(dot(n2,normalize(vec3(-.35,.55,.75)+vec3(0.,0.,1.))),0.),38.);',
  '    vec3 c2=vec3(.36,.24,.05)*(.2+1.35*dd)+vec3(1.,.86,.45)*sp2*.7;',
  '    c2=mix(c2,vec3(1.,.82,.3)*(.7+.4*sp2),smoothstep(vb+.012,vb,v)*.9);',   // gold trim along the scallop edge
  '    c2*=.75+.25*smoothstep(1.,.9,v);gl_FragColor=vec4(c2,1.);return;}',
  '  bool left=x<.5;float s=left?x:1.-x;',
  '  if(s>e){discard;}',
  '  float u=s/e;',
  '  float d=.0035;',
  '  float h=H(u,v);',
  '  float hx=(H(u+d,v)-H(u-d,v))/(2.*d);',
  '  float hy=(H(u,v+d)-H(u,v-d))/(2.*d);',
  '  float sc=.02*(1.+2.4*p);',
  '  vec3 n=normalize(vec3(-hx*sc*(left?-1.:1.)*-1.,-hy*sc*.35,1.));',
  '  vec3 L=normalize(vec3(-.35,.55,.75)),V=vec3(0.,0.,1.),Hh=normalize(L+V);',
  '  float diff=max(dot(n,L),0.);',
  '  float ao=.35+.65*clamp(h*.4+.5,0.,1.);ao*=ao*1.25;',                        // deep valleys between folds
  // anisotropic satin sheen (Kajiya-Kay): thread runs vertically, so highlights stretch along the fold
  '  vec3 T=normalize(vec3(0.,1.,0.)-n*n.y);float th=dot(T,Hh);float sT=sqrt(max(1.-th*th,0.));',
  '  float sat=(pow(sT,7.)*.42+pow(sT,34.)*.6)*smoothstep(0.,.35,diff);',
  '  float sheen=pow(1.-abs(n.x)*.9,6.)*.5;',
  '  vec3 sh=vec3(.045,.027,.004),mid=vec3(.58,.37,.07),hi=vec3(1.,.9,.62);',    // bronze shadow, gold mid, champagne highlight
  '  vec3 col=mix(sh,mid,clamp(diff*ao*.95,0.,1.))+hi*sat*(.3+.7*ao)+vec3(.93,.68,.14)*sheen*diff*.7;',
  '  col+=vec3(.95,.72,.25)*.11*smoothstep(.1,.9,.5+.5*n.x*(left?-1.:1.)*6.)*ao;',
  '  float wv=fract(sin(floor(gl_FragCoord.x)*12.9898)*43758.5453);col*=.985+.03*wv;',  // fine thread weave
  '  col*=.5+.5*smoothstep(1.,.5,v)+.12;',                                       // darker under the rod, stage light spills lower
  '  col*=.78+.22*smoothstep(0.,.3,v);',                                         // floor shadow
  '  float trim=smoothstep(.985,1.,u);',                            // gold edge on the leading side
  '  col=mix(col,vec3(1.,.82,.3)*(.65+.5*sat),trim*.85);',
  '  float edgeShade=smoothstep(.0,.06,u);col*=mix(.55,1.,edgeShade);',
  '  gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  var st = document.createElement('style'); st.textContent = css;
  var box = document.createElement('div'); box.id = 'agc'; box.setAttribute('aria-hidden', 'true');
  var cv = document.createElement('canvas');
  var txt = document.createElement('div'); txt.className = 't';
  txt.innerHTML = '<small>Welcome to</small><b>AG TECHNICALS</b><i></i>';

  var D2 = document, gl = null;
  try { gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); } catch (e) {}
  if (!gl) { cssFallback(); return; }

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { cssFallback(); return; }
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cssFallback(); return; }
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uRes = gl.getUniformLocation(pr, 'res'), uT = gl.getUniformLocation(pr, 't'), uP = gl.getUniformLocation(pr, 'p');

  (document.head || document.documentElement).appendChild(st);
  box.appendChild(cv);
  var cc = D2.createElement('div'); cc.className = 'cc';
  for (var k = 0; k < 20; k++) {
    var i2 = D2.createElement('i'), b2 = D2.createElement('b'), w = 7 + Math.random() * 7, cols = k % 2 ? ['#22c55e', '#0b6b30', 'rgba(34,197,94,.6)'] : ['#ef4444', '#7a1212', 'rgba(239,68,68,.6)'];
    i2.style.cssText = 'left:' + (3 + Math.random() * 94).toFixed(1) + '%;--d:' + (6 + Math.random() * 5).toFixed(1) + 's;--dl:-' + (Math.random() * 9).toFixed(1) + 's';
    b2.style.cssText = '--w:' + w.toFixed(1) + 'px;--h:' + (w * (1.4 + Math.random() * 1.3)).toFixed(1) + 'px;--c:' + cols[0] + ';--k:' + cols[1] + ';--g:' + cols[2] + ';--sd:' + (1.6 + Math.random() * 1.8).toFixed(1) + 's;--dl:-' + (Math.random() * 3).toFixed(1) + 's';
    i2.appendChild(b2); cc.appendChild(i2);
  }
  box.appendChild(cc); box.appendChild(txt);
  (document.body || document.documentElement).appendChild(box);

  var dpr = 1;   // full-res not needed for soft silk; keeps weak GPUs smooth
  function size() { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); gl.viewport(0, 0, cv.width, cv.height); }
  size();

  var t0 = performance.now(), done = false, fixT = /agc=([\d.]+)/.exec(location.hash); fixT = fixT ? parseFloat(fixT[1]) : null;   // #agc=1.2 freezes one frame (preview)
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function end() { agcFree(); if (done) return; done = true; box.remove(); st.remove(); }
  box.addEventListener('click', function () { box.classList.add('out'); setTimeout(end, 380); });   // tap to skip
  var first = 0, lastNow = 0, slow = 0, scale = 1;
  function frame(now) {
    if (done) return;
    if (!first) { first = now; lastNow = now; }                    // timeline starts at the FIRST painted frame, so a busy page never eats the welcome
    var dt = now - lastNow; lastNow = now;
    // adaptive quality: if frames are slow, render fewer pixels (the canvas is stretched by CSS, silk is soft so it is not visible)
    if (dt > 45 && now - first > 150) { if (++slow >= 4 && scale > .45) { scale = Math.max(.45, scale * .75); slow = 0; cv.width = Math.round(innerWidth * scale); cv.height = Math.round(innerHeight * scale); gl.viewport(0, 0, cv.width, cv.height); } }
    else if (slow > 0) slow--;
    var t = fixT !== null ? fixT : (now - first) / 1000;
    var p = ease((t - OPEN_AT) / OPEN_DUR);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uT, t); gl.uniform1f(uP, p);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (fixT === null && t > OPEN_AT + OPEN_DUR - .1 && !box.classList.contains('out')) { box.classList.add('out'); setTimeout(end, 380); }
    if (fixT === null && t > END_AT + .5) { end(); return; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* simple CSS drapes when WebGL is not available */
  function cssFallback() {
    st.textContent = css + '#agc .p{position:absolute;top:0;bottom:0;width:50.5%;background:linear-gradient(180deg,rgba(255,226,140,.2),transparent 40%,rgba(0,0,0,.5)),repeating-linear-gradient(90deg,#070502 0,#1b1405 2.2%,#4a380d 4.4%,#8a6a14 5.6%,#4a380d 6.8%,#1b1405 9%,#070502 11.5%)}' +
      '#agc .l{left:0;border-right:3px solid #f5c542;animation:agcL 1.3s cubic-bezier(.77,0,.18,1) 3.4s forwards}#agc .r{right:0;border-left:3px solid #f5c542;animation:agcR 1.3s cubic-bezier(.77,0,.18,1) 3.4s forwards}' +
      '@keyframes agcL{to{transform:translateX(-102%)}}@keyframes agcR{to{transform:translateX(102%)}}';
    (document.head || document.documentElement).appendChild(st);
    box.innerHTML = '<div class="p l"></div><div class="p r"></div>'; box.appendChild(txt);
    (document.body || document.documentElement).appendChild(box);
    setTimeout(function () { agcFree(); box.remove(); st.remove(); }, 5000);
  }
})();
