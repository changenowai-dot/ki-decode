// Landschaft im Kopf der Startseite: ein einziger Shader, kein Bild, kein Video.
// Licht, Tiefe und Kamera sind drei Regler von 0 bis 1.
{
const $ = s => document.querySelector(s), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('canvas'), kopf = $('.kopf'), gl = cv.getContext('webgl', { antialias: false, alpha: false });
const ziel = [0, 0, 0], ist = [0, 0, 0], maus = [0, 0], mi = [0, 0];
const FS = `precision highp float;
uniform vec2 R, M; uniform float T, L, D, K;
float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ float a = .5, v = 0.; for(int i=0;i<5;i++){ v += a*n(p); p = p*2.03+17.; a *= .5; } return v; }
float grat(float x, float s){ float a = .55, v = 0.; for(int i=0;i<6;i++){ float q = n(vec2(x, s)); v += a*(i<2 ? 1.-abs(2.*q-1.) : q); x = x*2.07+9.1; a *= .45; } return v; }
// Tannen: vier versetzte Reihen; nach oben schmaler, jede Astlage unten breit
float wald(float x, float y, float s){ float v = 0.;
  for(int i=0;i<4;i++){ float f = float(i), c = x*(1.+f*.31)+f*3.7, z = floor(c), r = h(vec2(z, s+f)), H = .5+.6*r*r+.12*f*(r-.4);
    float q = y/H, lag = fract(q*(6.+3.*r)+r), u = abs(fract(c)-.5+(r-.5)*.24);
    float w = (1.-q)*(.36-.17*lag)+.012*(h(vec2(floor(q*40.), z))-.5);
    v = max(v, smoothstep(.02, -.02, u-w)*step(q, 1.)); } return v; }
vec3 himmel(vec2 p, vec2 S, float t){
  vec3 c = mix(vec3(1.,.7,.43), vec3(.95,.38,.42), smoothstep(0., .17, p.y));
  c = mix(c, vec3(.55,.21,.49), smoothstep(.1, .36, p.y)); c = mix(c, vec3(.16,.08,.3), smoothstep(.28, .7, p.y));
  float d = length(p-S); c += vec3(1.,.55,.22)*exp(-d*4.2)*.55 + vec3(1.,.8,.5)*exp(-d*15.)*.7;
  float w = fb(vec2(p.x*1.5+t*.012, p.y*6.5)), w2 = fb(vec2(p.x*3.2-t*.018+4., p.y*13.));
  float q = smoothstep(.44, .74, w*.72+w2*.3)*smoothstep(.02, .16, p.y);
  vec3 wc = mix(vec3(.38,.16,.44), vec3(1.,.64,.46), exp(-d*2.));
  c = mix(c, wc, q*.85) + vec3(1.,.5,.3)*q*(1.-q)*exp(-d*2.2)*.9;
  vec2 g = p*90., z = floor(g); float st = step(.985, h(z))*smoothstep(.12, 0., length(fract(g)-.5));
  c += st*smoothstep(.3, .6, p.y)*(1.-q)*(.6+.4*sin(t*2.+z.x));
  return mix(c, vec3(1.,.96,.82), smoothstep(.0585, .0555, d)); }
void main(){
  float asp = R.x/R.y, t = T; vec2 p = (gl_FragCoord.xy-.5*R)/R.y; p.y += HORIZ;
  p /= 1.+.035*K*sin(t*.08);
  float kx = K*t*.028+M.x*.05*K, ky = K*(sin(t*.11)*.012+M.y*.02);
  vec2 S = vec2(asp*(asp>1. ? .24 : .14), asp>1. ? .19 : .1);
  vec3 fl = mix(vec3(.525,.74,.918), vec3(1.,.84,.2), smoothstep(.062, .06, length(p-S)));
  vec3 c = mix(fl, himmel(p+vec2(0., ky*.3), S, t), L);
  for(int i=0;i<6;i++){ float f = float(i), z = f/5.;
    float sp = mix(.12, 1.9, z*z), y0 = mix(.1, -.2, pow(z, 1.15)), am = mix(.2, .12, z), fr = mix(1.5, 2.3, z), lauf = kx*sp*6.;
    float g = y0+am*(grat(p.x*fr+lauf+f*13.7, f*7.+2.)-.45)-ky*(1.+z*5.);
    float da = i==2 ? 1. : D;                                   // ohne Tiefe bleibt eine einzige Kulisse
    if(i==2) g = mix(-.06+.13*(1.-abs(fract(p.x*1.35+.3)*2.-1.)), g, D);
    float e = mix(.0012, .0024, z), m = smoothstep(g+e, g-e, p.y), u = max(0., g-p.y);
    if(i>2){ float s = (f-3.)/2., H = mix(.045, .2, s*s); m = max(m, wald((p.x+lauf/fr)*mix(44., 9., s), (p.y-g)/H, f)); }
    m *= da;
    vec3 k = mix(mix(vec3(.95,.52,.46), vec3(.6,.25,.44), min(1., z*2.2)), vec3(.1,.04,.18), pow(z, .7));
    vec3 dunst = mix(vec3(1.,.7,.5), vec3(.5,.2,.42), z);
    k = mix(k, dunst, smoothstep(0., mix(.16, .34, z), u)*(1.-z)*.75*D);            // nach unten verschwindet jede Kette im Dunst
    k += vec3(1.,.55,.28)*smoothstep(.012, 0., u)*exp(-abs(p.x-S.x)*2.4)*(1.-z*.4)*.6*step(z, .5);  // heller Rand zur Sonne hin
    vec3 kf = mix(mix(vec3(.5,.76,.4), vec3(.24,.5,.28), z), fl, (1.-z)*.4*D);
    c = mix(c, mix(kf, k, L), m);
  }
  vec2 ri = normalize(p-S+1e-4); float str = fb(ri*3.2+vec2(7., t*.03));
  c += vec3(1.,.55,.28)*pow(str, 2.4)*exp(-length(p-S)*1.9)*.4*L*smoothstep(.05, .11, length(p-S))*smoothstep(-.3, .1, p.y);
  float fu = 0.;
  for(int i=0;i<14;i++){ float f = float(i), r = .0016+.0025*h(vec2(f, 9.));
    vec2 q = vec2((h(vec2(f, 1.))-.5)*asp*1.1+sin(t*.2+f*2.)*.05, -.42+fract(h(vec2(f, 3.))+t*.013*(1.+h(vec2(f, 5.))))*.5);
    fu += smoothstep(r*2.6, 0., length(p-q))*(.5+.5*sin(t*1.4+f*5.)); }
  c += vec3(1.,.75,.4)*fu*L*D;
  vec2 v = gl_FragCoord.xy/R-.5; c *= 1.-L*dot(v, v)*.5; c = clamp(c, 0., 1.); c = mix(c, c*c*(3.-2.*c), .3*L);
  c += (h(gl_FragCoord.xy+fract(t))-.5)*.02*L;
  gl_FragColor = vec4(c, 1.); }`.replace('HORIZ', '.1');
const U = {};
if (gl) {
  const teil = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram(); gl.attachShader(P, teil(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(P, teil(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const k of 'RTLDKM') U[k] = gl.getUniformLocation(P, k);
}
let q = 1, zeit = 40, letzt = 0, lang = 0, da = true, wartet = false;
const weiter = () => { if (!wartet) { wartet = true; requestAnimationFrame(bild); } };
const groesse = () => { const s = Math.min(Math.min(devicePixelRatio || 1, 1.5), 1600 / Math.max(cv.clientWidth, cv.clientHeight)) * q; cv.width = Math.max(2, cv.clientWidth * s); cv.height = Math.max(2, cv.clientHeight * s); };
function bild(j) {
  wartet = false; const d = letzt ? Math.min(.1, (j - letzt) / 1000) : 0;
  lang = letzt && j - letzt > 42 ? lang + 1 : Math.max(0, lang - .5); letzt = j;
  if (lang > 24 && q > .35) { q *= .75; lang = 0; groesse(); }          // schwache Geräte: kleiner rechnen
  for (let i = 0; i < 3; i++) ist[i] += (ziel[i] - ist[i]) * (ruhig ? 1 : Math.min(1, d * 2.6));
  for (let i = 0; i < 2; i++) mi[i] += (maus[i] - mi[i]) * d * 2;
  if (!ruhig) zeit += d;
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, zeit); gl.uniform1f(U.L, ist[0]); gl.uniform1f(U.D, ist[1]); gl.uniform1f(U.K, ist[2]); gl.uniform2f(U.M, mi[0], mi[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  if (da && !ruhig) weiter();
}
const gro = new ResizeObserver(() => { groesse(); weiter(); }); gro.observe(cv);
const sicht = new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !da) letzt = 0; da = v; if (v) weiter(); }); sicht.observe(kopf);
kopf.addEventListener('pointermove', e => { maus[0] = e.clientX / innerWidth - .5; maus[1] = .5 - e.clientY / innerHeight; });

const SATZ = [' Die Sonne steht tief und färbt Himmel und Wolken.', ' Vorne dunkle Tannen, dahinter immer hellere Berge im Dunst.', ' Die Kamera fliegt langsam daran vorbei.'];
const knopf = [...document.querySelectorAll('[data-k]')];
const stelle = (i, an) => {
  ziel[i] = an ? 1 : 0; knopf[i].setAttribute('aria-pressed', !!an); kopf.classList.toggle('hell', !!ziel[0]);
  const p = $('#prompt'); p.textContent = '„Mach mir eine Landschaft mit Bergen.';
  SATZ.forEach((s, j) => { if (ziel[j]) { const b = document.createElement('b'); b.textContent = s; p.append(b); } }); p.append('“'); weiter();
};
stelle(0, false);
const uhr = [0, 1, 2].map(i => setTimeout(() => stelle(i, true), ruhig ? 0 : 1300 + i * 1500));
knopf.forEach((b, i) => b.onclick = () => { uhr.forEach(clearTimeout); stelle(i, !ziel[i]); });
}
