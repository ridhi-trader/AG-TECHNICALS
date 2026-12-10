/* AG welcome curtain (about 5 s: closed 3.4 s, opens 1.3 s): a real-looking gold-black silk curtain (WebGL shader: pleats, soft light, silk sheen).
   Shows "Welcome to AG Technicals", then the drapes gather to the sides and the whole thing removes itself (~3 s).
   Home page only, once per browser session. Falls back to a CSS curtain without WebGL. */
(function () {
  try {
    if (location.pathname !== '/' && !/^\/index(\.html)?$/.test(location.pathname)) return;
    if (sessionStorage.getItem('ag_curtain') && !/agc=/.test(location.hash)) return;
    sessionStorage.setItem('ag_curtain', '1');
  } catch (e) {}
  
  var OPEN_AT = 3.4, OPEN_DUR = 1.3, END_AT = 4.95;

  window._agcBusy = true;
  function agcFree() { if (!window._agcBusy) return; window._agcBusy = false; try { window.dispatchEvent(new Event('agc-done')); } catch (e) {} }
  setTimeout(agcFree, 6500);

  var css = '#agc{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:transparent}' +
  '#agc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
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
  '  float ph=u*6.2831*4.6+.9*sin(u*2.4+v*1.9)+.5*sin(v*2.2+t*.7+u*1.3)*(.4+p);',
  '  float h=sin(ph)+.16*sin(ph*2.1+1.1);',
  '  return amp*h;}',
  'void main(){',
  '  vec2 q=gl_FragCoord.xy/res;float x=q.x,v=q.y;',
  '  float e=mix(.505,.075,p);',                                    // each panel gathers toward its own side
  '  bool left=x<.5;float s=left?x:1.-x;',
  '  if(s>e){discard;}',
  '  float u=s/e;',
  '  float d=.0035;',
  '  float h=H(u,v);',
  '  float hx=(H(u+d,v)-H(u-d,v))/(2.*d);',
  '  float hy=(H(u,v+d)-H(u,v-d))/(2.*d);',
  '  float sc=.016*(1.+2.4*p);',                                    // folds get deeper as the cloth bunches up
  '  vec3 n=normalize(vec3(-hx*sc*(left?-1.:1.)*-1.,-hy*sc*.35,1.));',
  '  vec3 L=normalize(vec3(-.35,.55,.75)),V=vec3(0.,0.,1.),Hh=normalize(L+V);',
  '  float diff=max(dot(n,L),0.);',
  '  float spec=pow(max(dot(n,Hh),0.),38.);',
  '  float sheen=pow(1.-abs(n.x)*.9,6.)*.55;',                      // silk glow on folds that face sideways
  '  float ao=.55+.45*clamp(h*.35+.5,0.,1.);',
  '  vec3 base=vec3(.34,.225,.045);',
  '  vec3 col=base*(.18+1.35*diff)*ao+vec3(1.,.86,.45)*spec*.75+vec3(.93,.68,.14)*sheen*diff*.8;',
  '  col*=.55+.45*smoothstep(1.,.55,v)+.1;',                        // darker under the rod
  '  col*=.8+.2*smoothstep(0.,.35,v);',                             // soft floor shadow at the very bottom
  '  float trim=smoothstep(.985,1.,u);',                            // gold edge on the leading side
  '  col=mix(col,vec3(1.,.82,.3)*(.65+.5*spec),trim*.85);',
  '  float edgeShade=smoothstep(.0,.06,u);col*=mix(.55,1.,edgeShade);',
  '  gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  var st = document.createElement('style'); st.textContent = css;
  var box = document.createElement('div'); box.id = 'agc'; box.setAttribute('aria-hidden', 'true');
  var cv = document.createElement('canvas');
  var txt = document.createElement('div'); txt.className = 't';
  txt.innerHTML = '<small>Welcome to</small><b>AG TECHNICALS</b><i></i>';

  var gl = null;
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
  box.appendChild(cv); box.appendChild(txt);
  (document.body || document.documentElement).appendChild(box);

  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  function size() { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); gl.viewport(0, 0, cv.width, cv.height); }
  size();

  var t0 = performance.now(), done = false, fixT = /agc=([\d.]+)/.exec(location.hash); fixT = fixT ? parseFloat(fixT[1]) : null;   // #agc=1.2 freezes one frame (preview)
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function end() { agcFree(); if (done) return; done = true; box.remove(); st.remove(); }
  box.addEventListener('click', function () { box.classList.add('out'); setTimeout(end, 380); });   // tap to skip
  function frame(now) {
    if (done) return;
    var t = fixT !== null ? fixT : (now - t0) / 1000;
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
