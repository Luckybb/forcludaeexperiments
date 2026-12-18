// Pinned hero: a giant word painted into the 3D backdrop, a studio rendered product
// flying across it, scenes change with scroll.
import * as THREE from 'three';
import { makeEnv, makeProduct, fontsReady } from './products.js';

const SC = [
  { word: 'GLOW', bg: '#1a120c', ink: '#f2c14e', ui: '#f4ead8', p: 'serum', tilt: -1.95, tx: 0.25, s: 1.42, cat: 'Skincare' },
  { word: 'FIZZ', bg: '#0f1d2e', ink: '#ff5b3a', ui: '#f4ead8', p: 'can', tilt: 0.34, tx: 0.45, s: 1.62, cat: 'Beverage' },
  { word: 'NOIR', bg: '#efe5d3', ink: '#17110c', ui: '#17110c', p: 'perfume', tilt: -0.2, tx: 0.55, s: 1.32, cat: 'Fragrance' },
];

const hero = document.getElementById('hero');
const canvas = document.getElementById('hero3d');
const root = document.documentElement;

async function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { root.classList.add('no-webgl'); return; }
  await fontsReady();

  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.environment = makeEnv(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 9);
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-3, 5, 6); scene.add(key);

  /* backdrop plane with the word painted on a canvas */
  const BD = -4, bdCanvas = document.createElement('canvas'), bx = bdCanvas.getContext('2d');
  const bdTex = new THREE.CanvasTexture(bdCanvas); bdTex.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bdTex, toneMapped: false }));
  backdrop.position.z = BD; scene.add(backdrop);

  /* products */
  const items = SC.map((c) => {
    const prod = makeProduct(c.p);
    const pivot = new THREE.Group(), spin = new THREE.Group();
    spin.add(prod.group); pivot.add(spin); scene.add(pivot);
    const acc = prod.accents.map((a) => { a.mesh.rotation.set(...a.rot); scene.add(a.mesh); return a; });
    return { c, pivot, spin, acc };
  });

  let W = 0, H = 0, unit = 1, mobile = false, fontPx = 100, capR = 0.75, dirty = true, lastS = -1;
  const colA = new THREE.Color(), colB = new THREE.Color(), tmp = new THREE.Color();

  function resize() {
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.75);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    mobile = camera.aspect < 0.85;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(14)) * 9, vw = vh * camera.aspect;
    unit = Math.min(vw / 5.4, vh / 3.3) * (mobile ? 1.15 : 1);
    const bh = 2 * Math.tan(THREE.MathUtils.degToRad(14)) * (9 - BD);
    backdrop.scale.set(bh * camera.aspect, bh, 1);
    W = Math.min(3200, Math.round(w * dpr)); H = Math.round(W * h / w);
    bdCanvas.width = W; bdCanvas.height = H;
    bx.font = '400 100px Anton, Impact, sans-serif';
    capR = bx.measureText('H').actualBoundingBoxAscent / 100 || 0.75;
    const wmax = Math.max(...SC.map((c) => bx.measureText(c.word).width));
    fontPx = Math.min((W * (mobile ? 0.9 : 0.8)) / wmax * 100, H * (mobile ? 0.3 : 0.56) / capR);
    dirty = true;
  }

  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  function paint(a, t) {
    const A = SC[a], B = SC[Math.min(a + 1, SC.length - 1)];
    colA.set(A.bg).lerp(colB.set(B.bg), t);
    bx.fillStyle = '#' + colA.getHexString(); bx.fillRect(0, 0, W, H);
    // soft studio light behind the product
    const gl = bx.createRadialGradient(W * 0.52, H * 0.5, 0, W * 0.52, H * 0.5, Math.max(W, H) * 0.6);
    const lightBg = tmp.set(A.bg).lerp(colB.set(B.bg), t).getHSL({}).l > 0.5;
    gl.addColorStop(0, lightBg ? 'rgba(255,255,255,.55)' : 'rgba(255,220,170,.13)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    bx.fillStyle = gl; bx.fillRect(0, 0, W, H);
    const vg = bx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, lightBg ? 'rgba(80,50,20,.18)' : 'rgba(0,0,0,.45)');
    bx.fillStyle = vg; bx.fillRect(0, 0, W, H);

    bx.font = `400 ${fontPx}px Anton, Impact, sans-serif`; bx.textBaseline = 'alphabetic';
    const cap = fontPx * capR, base = H * (mobile ? 0.47 : 0.53) + cap / 2;
    bx.save(); bx.beginPath(); bx.rect(0, base - cap - fontPx * 0.04, W, cap + fontPx * 0.08); bx.clip();
    const drawWord = (word, color, dir, k) => {
      const letters = [...word], ws = letters.map((l) => bx.measureText(l).width);
      const gap = fontPx * 0.015, total = ws.reduce((s, v) => s + v, 0) + gap * (letters.length - 1);
      let x = (W - total) / 2; bx.fillStyle = color;
      letters.forEach((l, i) => {
        const lt = ease(clamp(k * 1.5 - i * 0.12));
        bx.fillText(l, x, base + dir * lt * cap * 1.1);
        x += ws[i] + gap;
      });
    };
    if (t <= 0 || a === SC.length - 1) drawWord(A.word, A.ink, 0, 0);
    else { drawWord(A.word, A.ink, -1, t); drawWord(B.word, B.ink, 1, 1 - t); }
    bx.restore();
    bdTex.needsUpdate = true;
  }

  // scroll state
  let s = 0, sTarget = 0, mx = 0, my = 0, smx = 0, smy = 0;
  function readScroll() {
    const r = hero.getBoundingClientRect();
    const total = hero.offsetHeight - innerHeight;
    sTarget = clamp(-r.top / Math.max(1, total)) * (SC.length - 1 + 0.35);
  }
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('resize', () => { resize(); readScroll(); });
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const caps = [...document.querySelectorAll('[data-scene]')];
  let shownScene = -1;
  const v3 = new THREE.Vector3();

  function pose(it, i, a, t, time) {
    let ph; // 0 centre, >0 leaving, <0 arriving
    if (i === a) ph = (a === SC.length - 1) ? 0 : t;
    else if (i === a + 1) ph = -(1 - t);
    else { it.pivot.visible = false; it.acc.forEach((x) => (x.mesh.visible = false)); return; }
    const vis = Math.abs(ph) < 0.999;
    it.pivot.visible = vis; it.acc.forEach((x) => (x.mesh.visible = vis));
    if (!vis) return;
    const c = it.c, e = ease(Math.abs(ph)), sgn = Math.sign(ph);
    const cx = mobile ? 0 : c.tx * unit, cy = mobile ? 0.55 : 0.02;
    const out = sgn > 0 ? [-3.4, 2.6, 1.8] : [3.6, -2.8, 1.2];
    it.pivot.position.set(cx + out[0] * e * unit, cy + out[1] * e * unit + Math.sin(time * 0.9 + i) * 0.04, out[2] * e);
    it.pivot.rotation.set(0.12 + smy * 0.12, smx * 0.25, c.tilt + sgn * e * 1.3);
    it.pivot.scale.setScalar(c.s * unit * (1 - 0.25 * e));
    it.spin.rotation.y = time * 0.32 + s * 2.2 + (sgn > 0 ? e * 2 : -e * 2.5) - 0.35;
    it.acc.forEach((x, k) => {
      const par = 1.6 + k * 0.35;
      const ax = x.off[0] * unit * (mobile ? 0.75 : 1.15), ay = x.off[1] * unit * (mobile ? 1.2 : 1.05);
      x.mesh.position.set(
        cx + ax + out[0] * e * unit * par + smx * 0.12 * (1 + x.off[2]),
        cy + ay + out[1] * e * unit * par + Math.sin(time * 1.1 + k * 2) * 0.06 - smy * 0.08 * (1 + x.off[2]),
        x.off[2] + out[2] * e);
      x.mesh.rotation.set(x.rot[0] + time * x.spin * 0.6, x.rot[1] + time * x.spin, x.rot[2] + s * 1.5 * (k % 2 ? -1 : 1));
      x.mesh.scale.setScalar(x.s * unit * (1 - 0.3 * e));
    });
  }

  function uiColors(a, t) {
    const A = SC[a], B = SC[Math.min(a + 1, SC.length - 1)];
    root.style.setProperty('--hero-ui', '#' + tmp.set(A.ui).lerp(colB.set(B.ui), t).getHexString());
    root.style.setProperty('--hero-ink', '#' + tmp.set(A.ink).lerp(colB.set(B.ink), t).getHexString());
    root.style.setProperty('--hero-bg', '#' + tmp.set(A.bg).lerp(colB.set(B.bg), t).getHexString());
  }

  resize(); readScroll(); s = sTarget;
  root.classList.add('has-3d');
  const clock = new THREE.Clock();
  let running = true;
  new IntersectionObserver(([en]) => { running = en.isIntersecting; }, { rootMargin: '100px' }).observe(hero);

  renderer.setAnimationLoop(() => {
    if (!running) return;
    const time = clock.getElapsedTime();
    s += (sTarget - s) * 0.12;
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    const a = Math.min(Math.floor(s), SC.length - 1);
    const t = a === SC.length - 1 ? 0 : sstep(0.5, 1, s - a);
    if (dirty || Math.abs(s - lastS) > 0.0004) { paint(a, t); uiColors(a, t); lastS = s; dirty = false; }
    const act = t > 0.5 ? a + 1 : a;
    if (act !== shownScene) { shownScene = act; caps.forEach((el) => el.classList.toggle('on', +el.dataset.scene === act)); root.dataset.scene = act; }
    items.forEach((it, i) => pose(it, i, a, t, time));
    renderer.render(scene, camera);
  });
}

if (hero && canvas) start().catch((e) => { console.error(e); root.classList.add('no-webgl'); });
