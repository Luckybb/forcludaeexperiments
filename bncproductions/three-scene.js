// BNC Productions, homepage 3D.
// Hero: a morphing liquid glass form with dispersion, refracting the backdrop and a giant word.
// Showcase: a curved ring of ad creatives orbiting the glass, turned by scroll.
// Three.js is self hosted in /vendor. Ad cards are drawn in code from the page's own SVG renders.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const canvas = document.getElementById('three');
const stage = document.getElementById('stage');
if (canvas && stage) init();

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { document.documentElement.classList.add('no-webgl'); return; }
  document.documentElement.classList.add('has-3d');
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const small = Math.min(innerWidth, innerHeight) < 700;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.2, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  /* ---------- palettes (one per showcase step) ---------- */
  const pal = [
    { word: 'LIFESTYLE', base: '#140503', glow: '#ff5a2a', glow2: '#ffc2a0', tint: '#ffd9c4', ink: 'rgba(255,200,170,.20)' },
    { word: 'CAMPAIGN', base: '#03070f', glow: '#2f5c99', glow2: '#a9ccff', tint: '#d6e6ff', ink: 'rgba(170,205,255,.18)' },
    { word: 'PRODUCT', base: '#1a120c', glow: '#d79a5f', glow2: '#fff1de', tint: '#fff1e0', ink: 'rgba(255,230,200,.16)' },
    { word: 'ADS', base: '#03150e', glow: '#22b07a', glow2: '#c6ffe6', tint: '#dcfff0', ink: 'rgba(170,255,215,.18)' },
  ].map(p => ({ ...p, cBase: new THREE.Color(p.base), cGlow: new THREE.Color(p.glow), cGlow2: new THREE.Color(p.glow2), cTint: new THREE.Color(p.tint) }));

  /* ---------- giant word, drawn into the backdrop so the glass refracts it ---------- */
  const wordCanvas = document.createElement('canvas');
  wordCanvas.width = 2048; wordCanvas.height = 512;
  const wctx = wordCanvas.getContext('2d');
  const wordTex = new THREE.CanvasTexture(wordCanvas);
  let wordKey = '';
  function drawWord(text, ink) {
    if (wordKey === text) return; wordKey = text;
    wctx.clearRect(0, 0, 2048, 512);
    let size = 400; wctx.font = `700 ${size}px Geist, Arial, sans-serif`;
    while (wctx.measureText(text).width > 1980 && size > 100) { size -= 16; wctx.font = `700 ${size}px Geist, Arial, sans-serif`; }
    wctx.textAlign = 'center'; wctx.textBaseline = 'middle';
    wctx.fillStyle = '#fff'; wctx.fillText(text, 1024, 272);
    wordTex.needsUpdate = true;
  }

  /* ---------- backdrop ---------- */
  const bgU = {
    uBase: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uGlow2: { value: new THREE.Color() },
    uPos: { value: new THREE.Vector2(0.7, 0.5) }, uAspect: { value: 1 }, uTime: { value: 0 },
    uWord: { value: wordTex }, uWordPos: { value: new THREE.Vector2(0.6, 0.5) }, uWordW: { value: 1.2 }, uWordA: { value: 0.18 },
  };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms: bgU,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
    fragmentShader: `
      uniform vec3 uBase, uGlow, uGlow2; uniform vec2 uPos, uWordPos; uniform float uAspect, uTime, uWordW, uWordA; uniform sampler2D uWord; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 d = (vUv - uPos) * vec2(uAspect, 1.0);
        float r = length(d);
        float sweep = 0.5 + 0.5 * sin(atan(d.y, d.x) * 2.0 + uTime * 0.2);
        vec3 c = mix(uBase, uGlow, exp(-r * 2.0) * (0.7 + 0.3 * sweep));
        c = mix(c, uGlow2, exp(-r * 5.5) * 0.6);
        vec2 w = (vUv - uWordPos) * vec2(uAspect / uWordW, 4.0 / uWordW) + 0.5;
        if (w.x > 0.0 && w.x < 1.0 && w.y > 0.0 && w.y < 1.0) c = mix(c, uGlow2, texture2D(uWord, w).a * uWordA);
        c *= 1.0 - smoothstep(0.55, 1.5, length((vUv - 0.5) * vec2(uAspect, 1.0))) * 0.6;
        c += (h(vUv * 900.0 + fract(uTime)) - 0.5) * 0.03;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  bg.frustumCulled = false; bg.renderOrder = -10;
  scene.add(bg);

  /* ---------- liquid glass ---------- */
  const noise = `
    vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
    vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v){
      const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + 2.0 * C.xxx; vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
      i = mod(i, 289.0);
      vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 1.0/7.0; vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z); vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0) * 2.0 + 1.0; vec4 s1 = floor(b1) * 2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
    uniform float uTime, uAmp, uFreq; uniform vec3 uMouse;
    vec3 liquid(vec3 p){
      vec3 n = normalize(p);
      float a = snoise(n * uFreq + vec3(uTime * 0.22, uTime * 0.17, -uTime * 0.12));
      float b = snoise(n * uFreq * 1.9 - vec3(uTime * 0.3)) * 0.18;
      float m = smoothstep(1.1, 0.0, distance(n, uMouse)) * 0.28;
      return n * (1.0 + (a + b) * uAmp + m);
    }`;
  const liqU = { uTime: { value: 0 }, uAmp: { value: 0.2 }, uFreq: { value: 0.85 }, uMouse: { value: new THREE.Vector3(0, 0, 1) } };
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', metalness: 0, roughness: 0.03, transmission: 1, thickness: 2.2, ior: 1.45,
    dispersion: 6, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [120, 720],
    clearcoat: 1, clearcoatRoughness: 0.04, attenuationColor: new THREE.Color('#ffd9c4'), attenuationDistance: 4, specularIntensity: 1, envMapIntensity: 1.2,
  });
  glassMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, liqU);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + noise)
      .replace('#include <beginnormal_vertex>', `
        vec3 n0 = normalize(position);
        vec3 tg = normalize(cross(n0, abs(n0.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
        vec3 bt = normalize(cross(n0, tg));
        vec3 q0 = liquid(position);
        vec3 q1 = liquid(position + tg * 0.012);
        vec3 q2 = liquid(position + bt * 0.012);
        vec3 objectNormal = normalize(cross(q1 - q0, q2 - q0));
        if (dot(objectNormal, n0) < 0.0) objectNormal = -objectNormal;`)
      .replace('#include <begin_vertex>', 'vec3 transformed = q0;');
  };
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1, small ? 28 : 48), glassMat);
  const core = new THREE.Group(); core.add(blob); scene.add(core);

  // chrome orbit rings
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: 0.08, clearcoat: 1 });
  const rings = [[1.75, 0.012, 1.15, 0.35], [2.05, 0.008, -0.5, -0.9], [1.5, 0.006, 0.2, 1.3]].map(([r, t, rx, rz]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 220), chrome);
    m.rotation.set(rx, 0, rz); m.userData = { rx, rz }; core.add(m); return m;
  });
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 32), chrome); core.add(bead);
  const bead2 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 32, 32), chrome); core.add(bead2);

  // dust
  const N = small ? 260 : 520;
  const dust = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 2.6 + Math.random() * 5, a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 7; dust.set([Math.cos(a) * r, y, Math.sin(a) * r - 1.5], i * 3); }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({ size: 0.028, color: '#ffd2b8', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(dustGeo, dustMat); scene.add(points);

  /* ---------- ring of ad creatives ---------- */
  const ads = [
    ['p-perfume', ['#ff7a3d', '#6a1c05'], 'META REEL · 9:16', 'Smells like a night out.', 'Noir Parfum', '#fff3ec'],
    ['p-watch', ['#3f6aa6', '#07101f'], 'FEED · 4:5', 'Built to be passed down.', 'Meridian Watch Co.', '#f1e3bd'],
    ['p-serum', ['#fff6ea', '#cfb79a'], 'PDP · 1:1', '3 drops. 14 days.', 'Lumi Skincare', '#2b241c'],
    ['p-can', ['#9ff0c9', '#155c40'], 'STORY · 9:16', 'Summer, carbonated.', 'Fizz Sparkling', '#04241a'],
    ['p-buds', ['#4a4a58', '#0b0b10'], 'AMAZON · MAIN', 'Silence, on demand.', 'Pulse Audio', '#e9e9f2'],
    ['p-serum', ['#f3d9bd', '#a8774b'], 'UGC HOOK', 'Your skin, at 7am.', 'Lumi Skincare', '#2b1a0c'],
    ['p-watch', ['#2a2a32', '#08080b'], 'A+ MODULE', 'Gold, quietly.', 'Meridian Watch Co.', '#f1e3bd'],
    ['p-perfume', ['#f1dcc0', '#b58a5e'], 'CAROUSEL 1/5', 'Noir. Now in 50ml.', 'Noir Parfum', '#2a160a'],
    ['p-can', ['#ff9a6a', '#8a2a0a'], 'TIKTOK · 9:16', 'Zero sugar. All fizz.', 'Fizz Sparkling', '#200a02'],
    ['p-buds', ['#5a86c7', '#0c1a33'], 'FEED · 4:5', 'Hear everything.', 'Pulse Audio', '#eef4ff'],
  ];
  const defs = document.querySelector('svg defs')?.outerHTML || '';
  const symSvg = id => { const s = document.getElementById(id); return s ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.getAttribute('viewBox')}" width="400" height="520">${defs}${s.innerHTML}</svg>` : ''; };
  const imgCache = {};
  const loadSym = id => imgCache[id] ||= new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(symSvg(id)); });

  const R = 3.0, CW = 1.25, CH = 1.56;
  const cardGeo = new THREE.PlaneGeometry(CW, CH, 24, 1);
  { const pos = cardGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); const a = x / R; pos.setX(i, Math.sin(a) * R); pos.setZ(i, Math.cos(a) * R - R); } cardGeo.computeVertexNormals(); }
  const ring = new THREE.Group(); scene.add(ring);
  const cards = ads.map((ad, i) => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 800;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
    const m = new THREE.Mesh(cardGeo, mat);
    const a = i / ads.length * Math.PI * 2;
    m.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); m.rotation.y = a;
    m.userData = { a, draw: () => drawAd(c.getContext('2d'), ad).then(() => t.needsUpdate = true) };
    ring.add(m); return m;
  });
  async function drawAd(x, [sym, [g1, g2], fmt, head, brand, ink]) {
    const W = 640, H = 800;
    x.clearRect(0, 0, W, H);
    x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 44); x.clip();
    const gr = x.createRadialGradient(W * .5, H * .38, 20, W * .5, H * .45, H * .75); gr.addColorStop(0, g1); gr.addColorStop(1, g2);
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    const im = await loadSym(sym);
    if (im) { x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 60; x.shadowOffsetY = 40; x.drawImage(im, W * .5 - 150, 110, 300, 390); x.restore(); }
    x.font = '500 22px "Geist Mono", monospace'; const fw = x.measureText(fmt).width + 36;
    x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.roundRect(36, 36, fw, 46, 23); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(fmt, 54, 60);
    x.fillStyle = ink; x.textBaseline = 'alphabetic';
    x.font = '600 50px Geist, Arial, sans-serif';
    const words = head.split(' '); let line = '', y = 600; const lines = [];
    words.forEach(w => { const tl = line ? line + ' ' + w : w; if (x.measureText(tl).width > W - 90) { lines.push(line); line = w; } else line = tl; }); lines.push(line);
    y = 650 - (lines.length - 1) * 54; lines.forEach((l, k) => x.fillText(l, 44, y + k * 56));
    x.font = '400 24px Geist, Arial, sans-serif'; x.globalAlpha = .75; x.fillText(brand, 44, 742); x.globalAlpha = 1;
    x.font = '600 22px Geist, Arial, sans-serif'; const cw = x.measureText('Shop now →').width + 44;
    x.fillStyle = ink; x.beginPath(); x.roundRect(W - 44 - cw, 708, cw, 50, 25); x.fill();
    x.fillStyle = g2; x.fillText('Shop now →', W - 44 - cw + 22, 741);
    x.restore();
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.beginPath(); x.roundRect(1.5, 1.5, W - 3, H - 3, 43); x.stroke();
  }
  const drawAll = () => cards.forEach(c => c.userData.draw());
  drawAll(); document.fonts?.ready.then(drawAll);

  /* ---------- state ---------- */
  const steps = [...document.querySelectorAll('.show__step')];
  const show = document.getElementById('showcase');
  let target = 0, s = 0, mx = 0, my = 0, smx = 0, smy = 0, visible = true, layout = {}, ringRot = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    bgU.uAspect.value = w / h;
    const halfW = Math.tan(THREE.MathUtils.degToRad(17.5)) * 9 * camera.aspect;
    const mobile = camera.aspect < 0.85, dx = Math.min(halfW * 0.4, 3.3);
    layout = mobile
      ? { mobile, halfW, hero: { x: 0, y: 1.75, s: 0.78 }, show: { x: 0, y: 1.1, s: 0.6 }, ring: 0.62 }
      : { mobile, halfW, hero: { x: dx, y: 0.05, s: camera.aspect < 1.25 ? 1.25 : 1.55 }, show: { x: dx * 0.72, y: 0, s: 0.8 }, ring: camera.aspect < 1.25 ? 0.8 : 1 };
  }
  addEventListener('resize', resize); resize();

  function readScroll() {
    let a = 0;
    steps.forEach((st, i) => { if (st.getBoundingClientRect().top < innerHeight * 0.55) a = i; });
    target = a;
    const n = document.getElementById('showNow'); if (n) n.textContent = String(a + 1).padStart(2, '0');
    steps.forEach((st, i) => st.classList.toggle('active', i === a));
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll();

  const col = new THREE.Color();
  const lp = (key, k) => { const i = Math.min(3, Math.floor(k)), f = k - i; return col.copy(pal[i][key]).lerp(pal[Math.min(3, i + 1)][key], f); };
  const mouseDir = new THREE.Vector3(), inv = new THREE.Matrix4();
  const clock = new THREE.Clock();
  drawWord('CREATIVE');

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = reduce ? 4 : clock.elapsedTime;
    s += (target - s) * (reduce ? 1 : 1 - Math.pow(0.003, dt));
    smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;

    const k = Math.min(1, Math.max(0, scrollY / innerHeight));
    const e = k * k * (3 - 2 * k);
    const L = { x: layout.hero.x + (layout.show.x - layout.hero.x) * e, y: layout.hero.y + (layout.show.y - layout.hero.y) * e, s: layout.hero.s + (layout.show.s - layout.hero.s) * e };

    // backdrop + word
    bgU.uBase.value.copy(lp('cBase', s)); bgU.uGlow.value.copy(lp('cGlow', s)); bgU.uGlow2.value.copy(lp('cGlow2', s));
    const gx = 0.5 + L.x / (layout.halfW * 2), gy = 0.5 + L.y / (Math.tan(THREE.MathUtils.degToRad(17.5)) * 9 * 2);
    bgU.uPos.value.set(gx + smx * 0.04, gy - smy * 0.04);
    bgU.uWordPos.value.set(layout.mobile ? 0.5 : gx - 0.04, gy + 0.01);
    bgU.uWordW.value = layout.mobile ? 1.05 : 1.15;
    bgU.uTime.value = t;
    const near = Math.round(s);
    drawWord(k < 0.5 ? 'CREATIVE' : pal[near].word);
    bgU.uWordA.value = (k < 0.5 ? 0.22 * (1 - k * 2) : 0.2 * Math.min(1, (k - 0.5) * 2)) * (1 - Math.min(1, Math.abs(s - near) * 2.4));
    glassMat.attenuationColor.copy(lp('cTint', s));
    dustMat.color.copy(lp('cGlow2', s));

    // liquid glass
    liqU.uTime.value = t;
    liqU.uAmp.value = 0.2 + Math.min(0.12, Math.hypot(mx - smx, my - smy) * 1.4);
    core.position.set(L.x, L.y + Math.sin(t * 0.8) * 0.06, 0);
    core.scale.setScalar(L.s);
    blob.rotation.y = t * 0.12 + smx * 0.8; blob.rotation.x = smy * 0.5;
    blob.updateMatrixWorld();
    mouseDir.set(smx * 2.2, -smy * 2.2, 1).normalize().applyMatrix4(inv.copy(blob.matrixWorld).invert().setPosition(0, 0, 0)).normalize();
    liqU.uMouse.value.copy(mouseDir);
    rings.forEach((r, i) => { r.rotation.x = r.userData.rx + Math.sin(t * 0.3 + i) * 0.15 + smy * 0.3; r.rotation.y = t * (0.18 + i * 0.07) * (i % 2 ? -1 : 1); r.rotation.z = r.userData.rz + smx * 0.3; });
    bead.position.set(Math.cos(t * 0.7) * 1.75, Math.sin(t * 0.7) * 0.6, Math.sin(t * 0.7) * 1.4);
    bead2.position.set(Math.cos(-t * 0.9 + 2) * 2.05, Math.sin(-t * 0.9 + 2) * -0.8, Math.sin(-t * 0.9 + 2) * 1.2);
    points.rotation.y = t * 0.02 + smx * 0.1;

    // creative ring
    const showP = show ? Math.min(1, Math.max(0, -show.getBoundingClientRect().top / Math.max(1, show.offsetHeight - innerHeight))) : 0;
    const ringTarget = -showP * Math.PI * 2 * 0.9 - t * 0.04;
    ringRot += (ringTarget - ringRot) * (reduce ? 1 : 0.08);
    const rs = layout.ring * (0.35 + 0.65 * e);
    ring.visible = e > 0.02;
    ring.position.set(L.x, L.y - (1 - e) * 2.2, 0);
    ring.scale.setScalar(rs);
    ring.rotation.set(0.22 + smy * 0.12, ringRot + smx * 0.25, -0.08);
    cards.forEach(c => {
      const wz = Math.cos(c.userData.a + ring.rotation.y);   // 1 = facing camera
      c.material.opacity = e * Math.pow(Math.max(0, (wz + 0.15) / 1.15), 1.4);
      c.visible = c.material.opacity > 0.01;
    });

    camera.position.x = smx * 0.3; camera.position.y = 0.2 - smy * 0.22;
    camera.lookAt(L.x * 0.12, L.y * 0.15, 0);
    renderer.render(scene, camera);
  }
  frame();
}
