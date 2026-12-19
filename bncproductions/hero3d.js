// Clean hero 3D: one studio lit product on a slow turntable, swapping every few seconds.
import * as THREE from 'three';
import { makeEnv, makeProduct, fontsReady } from './products.js';

const SET = [
  { p: 'serum', cat: 'Skincare', s: 1.0, glow: 'rgba(242,193,78,.22)' },
  { p: 'perfume', cat: 'Fragrance', s: 1.05, glow: 'rgba(247,163,181,.2)' },
  { p: 'can', cat: 'Beverage', s: 1.22, glow: 'rgba(255,91,58,.2)' },
];
const HOLD = 4.2, SWAP = 1.1;

const canvas = document.getElementById('hero3d');
const hero = document.getElementById('top');
const root = document.documentElement;

async function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { root.classList.add('no-webgl'); return; }
  await fontsReady();
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  scene.environment = makeEnv(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 0.25, 8);
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(-3, 5, 5); scene.add(key);

  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sx = sc.getContext('2d'), g = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.5, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  const stage = new THREE.Group(); scene.add(stage);
  const items = SET.map((c) => {
    const prod = makeProduct(c.p);
    const spin = new THREE.Group(); spin.add(prod.group); spin.visible = false; stage.add(spin);
    return { c, spin, h: prod.len };
  });

  let mobile = false, unit = 1;
  function resize() {
    const r = hero.getBoundingClientRect(), w = r.width, h = r.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    mobile = camera.aspect < 0.9;
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(13)) * 8, vw = vh * camera.aspect;
    unit = mobile ? Math.min(vw / 3.6, vh / 8.2) : Math.min(vw / 6.8, vh / 3.3);
    stage.position.set(mobile ? 0 : vw * 0.22, mobile ? vh * 0.2 : -0.05, 0);
  }
  addEventListener('resize', resize); resize();

  let mx = 0, my = 0, smx = 0, smy = 0, scrollK = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('scroll', () => { scrollK = Math.min(1, scrollY / innerHeight); }, { passive: true });

  const catEl = document.getElementById('heroCat'), dots = [...document.querySelectorAll('.hero__dots b')];
  const glowEl = document.querySelector('.hero__glow');
  let shown = -1, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clock = new THREE.Clock();
  root.classList.add('has-3d');

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    const cyc = HOLD + SWAP, n = Math.floor(t / cyc), f = t - n * cyc;
    const cur = n % SET.length, nxt = (n + 1) % SET.length;
    const k = f < HOLD ? 0 : ease((f - HOLD) / SWAP);
    const active = k < 0.5 ? cur : nxt;
    if (active !== shown) {
      shown = active;
      if (catEl) catEl.textContent = SET[active].cat;
      dots.forEach((d, i) => d.classList.toggle('on', i === active));
      if (glowEl) glowEl.style.setProperty('--glow', SET[active].glow);
    }
    items.forEach((it, i) => {
      // sequential pop: the current product shrinks away, then the next one grows in
      let out = 0, inn = 0;
      if (i === cur) out = k < 0.5 ? ease(k * 2) : 1;
      else if (i === nxt && k > 0) inn = k > 0.5 ? 1 - ease((k - 0.5) * 2) : 1;
      else { it.spin.visible = false; return; }
      const a = i === cur ? 1 - out : 1 - inn;
      it.spin.visible = a > 0.01;
      if (!it.spin.visible) return;
      const s = it.c.s * unit * (0.15 + 0.85 * a);
      it.spin.scale.setScalar(s);
      it.spin.position.set(0, (it.h / 2) * s + out * 0.35 * unit + Math.sin(t * 1.1) * 0.03 * unit, 0);
      it.spin.rotation.set(0.08 + smy * 0.08, t * 0.45 + i * 2 + out * 3 - inn * 3 + smx * 0.4, 0);
    });
    shadow.scale.setScalar(unit * (1 + Math.sin(t * 1.1) * -0.04));
    shadow.material.opacity = 0.9;
    stage.rotation.x = scrollK * 0.15;
    stage.position.y = (mobile ? 2 * Math.tan(THREE.MathUtils.degToRad(13)) * 8 * 0.3 : -0.05) - unit * 0.9 + scrollK * 0.6;
    renderer.render(scene, camera);
  });
}

if (canvas && hero) start().catch((e) => { console.error(e); root.classList.add('no-webgl'); });
