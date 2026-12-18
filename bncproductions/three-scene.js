// BNC Productions, 3D hero and "one product, every scene" showcase.
// Products are modelled in code (no downloaded models). Three.js is self hosted in /vendor.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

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
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.2, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  /* ---------- scene palettes ---------- */
  const scenes = [
    { name: 'NOIR', base: '#120503', glow: '#ff5a2a', glow2: '#ffb08a', plinth: '#2a110a', rim: '#ff6a33', word: 'rgba(255,190,160,.16)' },
    { name: 'MERIDIAN', base: '#03070f', glow: '#2f5c99', glow2: '#9cc2ff', plinth: '#0d1626', rim: '#7fb0ff', word: 'rgba(170,200,255,.14)' },
    { name: 'LUMI', base: '#d9c6ae', glow: '#fff6ea', glow2: '#ffffff', plinth: '#cdb497', rim: '#ffd9b0', word: 'rgba(80,55,30,.12)' },
    { name: 'FIZZ', base: '#04160f', glow: '#2fbf86', glow2: '#c6ffe6', plinth: '#0b2a1e', rim: '#7dffc4', word: 'rgba(170,255,215,.14)' },
  ].map(s => ({ ...s, cBase: new THREE.Color(s.base), cGlow: new THREE.Color(s.glow), cGlow2: new THREE.Color(s.glow2), cPlinth: new THREE.Color(s.plinth), cRim: new THREE.Color(s.rim) }));

  /* ---------- backdrop (screen filling gradient, refracted by the glass) ---------- */
  const bgMat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: { uBase: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uGlow2: { value: new THREE.Color() }, uPos: { value: new THREE.Vector2(0.7, 0.5) }, uAspect: { value: 1 }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`,
    fragmentShader: `
      uniform vec3 uBase, uGlow, uGlow2; uniform vec2 uPos; uniform float uAspect, uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 p = vUv; vec2 d = (p - uPos) * vec2(uAspect, 1.0);
        float r = length(d);
        float g = exp(-r * 2.2);
        float g2 = exp(-r * 6.0);
        float sweep = 0.5 + 0.5 * sin(atan(d.y, d.x) * 3.0 + uTime * 0.25);
        vec3 c = mix(uBase, uGlow, g * (0.75 + 0.25 * sweep));
        c = mix(c, uGlow2, g2 * 0.55);
        c *= 1.0 - smoothstep(0.6, 1.5, length((vUv - 0.5) * vec2(uAspect, 1.0))) * 0.55;
        c += (h(vUv * 800.0 + uTime) - 0.5) * 0.025;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bg.frustumCulled = false; bg.renderOrder = -10;
  scene.add(bg);

  /* ---------- giant word behind the product ---------- */
  const wordCanvas = document.createElement('canvas');
  wordCanvas.width = 2048; wordCanvas.height = 512;
  const wordCtx = wordCanvas.getContext('2d');
  const wordTex = new THREE.CanvasTexture(wordCanvas);
  wordTex.colorSpace = THREE.SRGBColorSpace;
  wordTex.anisotropy = 4;
  const wordMat = new THREE.MeshBasicMaterial({ map: wordTex, transparent: true, depthWrite: false, toneMapped: false });
  const word = new THREE.Mesh(new THREE.PlaneGeometry(16, 4), wordMat);
  word.position.set(0, 0.1, -3.2);
  scene.add(word);
  let wordShown = -1;
  function drawWord(i) {
    const s = scenes[i];
    wordCtx.clearRect(0, 0, 2048, 512);
    wordCtx.font = '700 380px Geist, "Helvetica Neue", Arial, sans-serif';
    wordCtx.textAlign = 'center'; wordCtx.textBaseline = 'middle';
    let size = 380; while (wordCtx.measureText(s.name).width > 1960 && size > 120) { size -= 20; wordCtx.font = `700 ${size}px Geist, Arial, sans-serif`; }
    wordCtx.fillStyle = s.word; wordCtx.fillText(s.name, 1024, 270);
    wordCtx.lineWidth = 3; wordCtx.strokeStyle = s.word.replace(/[\d.]+\)$/, '.45)'); wordCtx.strokeText(s.name, 1024, 270);
    wordTex.needsUpdate = true; wordShown = i;
  }

  /* ---------- helpers ---------- */
  const tex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const metal = (color, rough = 0.22) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const glass = (color, att, dist = 1.4) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.04, transmission: 1, thickness: 1.2, ior: 1.5, attenuationColor: new THREE.Color(att), attenuationDistance: dist, clearcoat: 1, clearcoatRoughness: 0.05, specularIntensity: 1 });
  const products = [];
  const labelFonts = [];

  /* ---------- 1. Perfume ---------- */
  {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.55, 1.9, 0.85, 8, 0.2), glass('#fff6ef', '#ffb48a', 2.6));
    const liquid = new THREE.Mesh(new RoundedBoxGeometry(1.28, 1.15, 0.58, 6, 0.14), new THREE.MeshPhysicalMaterial({ color: '#ff7a33', roughness: 0.12, transmission: 0.7, thickness: 0.6, ior: 1.33, emissive: '#5a1400', emissiveIntensity: 0.25 }));
    liquid.position.y = -0.3;
    const labelTex = tex(512, 256, (x, w, h) => {
      x.fillStyle = 'rgba(25,10,5,.0)'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1b0b05'; x.textAlign = 'center';
      x.font = 'italic 120px "Instrument Serif", Georgia, serif'; x.fillText('Noir', w / 2, 140);
      x.font = '500 22px Geist, Arial, sans-serif'; x.letterSpacing = '8px'; x.fillText('EAU DE PARFUM', w / 2, 200);
    });
    labelFonts.push(() => labelTex.needsUpdate = true);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshPhysicalMaterial({ map: labelTex, transparent: true, roughness: 0.4, metalness: 0.2 }));
    label.position.set(0, -0.15, 0.431);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.22, 32), metal('#e9c27a', 0.18));
    neck.position.y = 1.05;
    const cap = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.62, 0.78, 6, 0.1), metal('#1a1a1c', 0.28));
    cap.position.y = 1.45;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 16, 64), metal('#e9c27a', 0.15));
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.15;
    g.add(body, liquid, label, neck, cap, ring);
    g.position.y = -0.15;
    products.push(wrap(g));
  }

  /* ---------- 2. Watch ---------- */
  let hourHand, minHand, secHand;
  {
    const g = new THREE.Group();
    const gold = metal('#e7c07a', 0.2);
    const caseM = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.32, 96), gold);
    caseM.rotation.x = Math.PI / 2;
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.09, 24, 128), gold);
    bezel.position.z = 0.16;
    const dialTex = tex(1024, 1024, (x, w) => {
      const gr = x.createRadialGradient(w * .4, w * .35, 40, w / 2, w / 2, w / 2);
      gr.addColorStop(0, '#29466f'); gr.addColorStop(1, '#050a14'); x.fillStyle = gr; x.fillRect(0, 0, w, w);
      x.translate(w / 2, w / 2);
      for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillStyle = i % 5 ? 'rgba(233,217,168,.5)' : '#f1dca4'; const L = i % 5 ? 22 : 60, W = i % 5 ? 4 : 14; x.fillRect(-W / 2, -w * .44, W, L); x.restore(); }
      x.fillStyle = '#f1dca4'; x.textAlign = 'center'; x.font = '500 46px Geist, Arial, sans-serif'; x.fillText('MERIDIAN', 0, -150);
      x.font = '400 24px Geist, Arial, sans-serif'; x.fillStyle = 'rgba(241,220,164,.7)'; x.fillText('AUTOMATIC', 0, 180);
    });
    labelFonts.push(() => dialTex.needsUpdate = true);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.93, 96), new THREE.MeshPhysicalMaterial({ map: dialTex, roughness: 0.35, metalness: 0.3, clearcoat: 1 }));
    dial.position.z = 0.165;
    const handMat = metal('#fff4dc', 0.15);
    const hand = (len, wid, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.02), handMat); m.geometry.translate(0, len / 2 - 0.06, 0); m.position.z = z; return m; };
    hourHand = hand(0.5, 0.07, 0.19); minHand = hand(0.75, 0.05, 0.2);
    secHand = hand(0.82, 0.015, 0.21); secHand.material = new THREE.MeshStandardMaterial({ color: '#ff5a2a', metalness: 0.5, roughness: 0.3 });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 24), gold); pin.rotation.x = Math.PI / 2; pin.position.z = 0.22;
    const crystal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.04, 96), glass('#ffffff', '#ffffff', 10));
    crystal.rotation.x = Math.PI / 2; crystal.position.z = 0.25;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 24), gold); crown.rotation.z = Math.PI / 2; crown.position.x = 1.13;
    const leather = new THREE.MeshPhysicalMaterial({ color: '#2a1810', roughness: 0.65, sheen: 1, sheenColor: new THREE.Color('#6b4a35') });
    const strapT = new THREE.Mesh(new RoundedBoxGeometry(0.82, 1.5, 0.16, 4, 0.06), leather); strapT.position.set(0, 1.55, -0.05); strapT.rotation.x = -0.25;
    const strapB = strapT.clone(); strapB.position.y = -1.55; strapB.rotation.x = 0.25;
    g.add(caseM, bezel, dial, hourHand, minHand, secHand, pin, crystal, crown, strapT, strapB);
    g.scale.setScalar(0.82); g.rotation.x = -0.12;
    products.push(wrap(g));
  }

  /* ---------- 3. Serum (amber dropper bottle) ---------- */
  {
    const g = new THREE.Group();
    const pts = [[0, -1.0], [0.62, -1.0], [0.7, -0.92], [0.72, -0.8], [0.72, 0.45], [0.66, 0.62], [0.42, 0.78], [0.28, 0.84], [0.28, 0.98], [0, 0.98]].map(([x, y]) => new THREE.Vector2(x, y));
    const bottle = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), glass('#ffe2bd', '#c8742a', 2.4));
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.1, 64), new THREE.MeshPhysicalMaterial({ color: '#ffc46b', transmission: 0.85, roughness: 0.08, thickness: 0.6, emissive: '#3a1a00', emissiveIntensity: 0.15 }));
    fluid.position.y = -0.38;
    const labelTex = tex(1024, 384, (x, w, h) => {
      x.fillStyle = '#f6efe4'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#2b241c'; x.textAlign = 'center';
      x.font = '600 96px Geist, Arial, sans-serif'; x.letterSpacing = '24px'; x.fillText('LUMI', w * 0.25, 190);
      x.font = '400 30px Geist, Arial, sans-serif'; x.letterSpacing = '6px'; x.fillText('VITAMIN C SERUM', w * 0.25, 260);
      x.fillRect(w * 0.25 - 60, 300, 120, 3);
    });
    labelFonts.push(() => labelTex.needsUpdate = true);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.735, 0.735, 0.72, 96, 1, true), new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.55, side: THREE.DoubleSide }));
    label.position.y = -0.2; label.rotation.y = -Math.PI / 2;
    const rubber = new THREE.MeshPhysicalMaterial({ color: '#141414', roughness: 0.45, clearcoat: 0.4 });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.38, 48), metal('#d9b46a', 0.2)); collar.position.y = 1.15;
    const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.5, 12, 32), rubber); bulb.position.y = 1.72;
    g.add(bottle, fluid, label, collar, bulb);
    g.position.y = -0.3; g.scale.setScalar(1.08);
    products.push(wrap(g));
  }

  /* ---------- 4. Can ---------- */
  {
    const g = new THREE.Group();
    const canTex = tex(1024, 512, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0f5c41'); gr.addColorStop(0.55, '#2fbf86'); gr.addColorStop(1, '#0a3a29');
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(220,255,240,${Math.random() * 0.25})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 14 + 2, 0, 7); x.fill(); }
      x.fillStyle = '#04241a'; x.textAlign = 'center';
      x.font = 'italic 190px "Instrument Serif", Georgia, serif'; x.fillText('fizz', w * 0.25, 280);
      x.font = '600 30px Geist, Arial, sans-serif'; x.letterSpacing = '10px'; x.fillText('SPARKLING MINT', w * 0.25, 350);
    });
    labelFonts.push(() => canTex.needsUpdate = true);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.0, 96, 1, true), new THREE.MeshPhysicalMaterial({ map: canTex, metalness: 0.75, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 }));
    body.rotation.y = -Math.PI / 2;
    const alu = metal('#c9cfcf', 0.25);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.16, 96), alu); top.position.y = 1.08;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.02, 96), alu); lid.position.y = 1.16;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 16, 96), alu); rim.rotation.x = Math.PI / 2; rim.position.y = 1.17;
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.55, 0.14, 96), alu); bot.position.y = -1.07;
    const tab = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.03, 0.18, 2, 0.01), alu); tab.position.set(0, 1.19, 0.15);
    g.add(body, top, lid, rim, bot, tab);
    g.rotation.z = -0.08; g.position.y = -0.05;
    products.push(wrap(g));
  }

  function wrap(inner) { const outer = new THREE.Group(); outer.add(inner); outer.userData.inner = inner; scene.add(outer); return outer; }

  /* ---------- studio: plinth, shadow, floating orbs ---------- */
  const plinthMat = new THREE.MeshPhysicalMaterial({ color: '#2a110a', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.35 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.36, 0.3, 96), plinthMat);
  plinth.position.y = -1.95;
  const shadowTex = tex(256, 256, (x, w) => { const gr = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, w); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.795;
  const studio = new THREE.Group(); studio.add(plinth, shadow); scene.add(studio);

  const orbs = [];
  const orbGeo = new THREE.SphereGeometry(1, 48, 48);
  const orbChrome = metal('#ffffff', 0.08);
  const orbGlass = glass('#ffffff', '#ffd2b8', 3);
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(orbGeo, i % 3 === 0 ? orbGlass : orbChrome);
    const s = 0.08 + Math.random() * 0.2;
    m.scale.setScalar(s);
    m.userData = { a: Math.random() * Math.PI * 2, r: 1.9 + Math.random() * 1.2, y: -1 + Math.random() * 2.6, sp: (0.15 + Math.random() * 0.25) * (Math.random() < 0.5 ? -1 : 1) };
    orbs.push(m); studio.add(m);
  }

  /* ---------- lights ---------- */
  const key = new THREE.DirectionalLight('#fff2e6', 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight('#ff6a33', 60, 0, 2); rim.position.set(-3, 2.5, -2.5); scene.add(rim);
  const rim2 = new THREE.PointLight('#ffffff', 25, 0, 2); rim2.position.set(3.2, -0.5, -2.2); scene.add(rim2);
  scene.add(new THREE.AmbientLight('#ffffff', 0.15));

  /* ---------- state ---------- */
  const steps = [...document.querySelectorAll('.show__step')];
  let target = 0, s = 0, mx = 0, my = 0, smx = 0, smy = 0, visible = true, layout = {};
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    bgMat.uniforms.uAspect.value = w / h;
    const halfW = Math.tan(THREE.MathUtils.degToRad(17.5)) * 9 * camera.aspect;
    const mobile = camera.aspect < 0.85;
    const dx = Math.min(halfW * 0.42, 3.4);
    layout = mobile
      ? { mobile, hero: { x: 0, y: 1.6, scale: 0.5 }, show: { x: 0, y: 1.15, scale: 0.62 }, glowX: 0.5, glowY: 0.72 }
      : { mobile, hero: { x: dx, y: 0, scale: camera.aspect < 1.25 ? 0.85 : 1 }, show: { x: dx, y: 0, scale: camera.aspect < 1.25 ? 0.85 : 1 }, glowX: 0.5 + dx / (halfW * 2), glowY: 0.5 };
  }
  addEventListener('resize', resize); resize();

  function readScroll() {
    let a = 0;
    steps.forEach((st, i) => { if (st.getBoundingClientRect().top < innerHeight * 0.55) a = i; });
    target = a;
    const word = document.getElementById('showNow');
    if (word) word.textContent = String(a + 1).padStart(2, '0');
    steps.forEach((st, i) => st.classList.toggle('active', i === a));
  }
  addEventListener('scroll', readScroll, { passive: true }); readScroll();

  document.fonts?.ready.then(() => { labelFonts.forEach(f => f()); drawWord(Math.round(s)); });
  drawWord(0);

  const col = new THREE.Color(), tmp = new THREE.Color();
  const lerpPal = (key, k) => { const i = Math.floor(k), f = k - i; const a = scenes[Math.min(i, 3)][key], b = scenes[Math.min(i + 1, 3)][key]; return col.copy(a).lerp(b, f); };
  const clock = new THREE.Clock();

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    s += (target - s) * (reduce ? 1 : 1 - Math.pow(0.0025, dt));
    smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;

    // layout blends from hero to showcase over the first screen of scrolling
    const k = Math.min(1, Math.max(0, scrollY / innerHeight));
    const L = { x: layout.hero.x + (layout.show.x - layout.hero.x) * k, y: layout.hero.y + (layout.show.y - layout.hero.y) * k, scale: layout.hero.scale + (layout.show.scale - layout.hero.scale) * k };
    plinth.visible = shadow.visible = !(layout.mobile && k < 0.6);

    // palette
    bgMat.uniforms.uBase.value.copy(lerpPal('cBase', s));
    bgMat.uniforms.uGlow.value.copy(lerpPal('cGlow', s));
    bgMat.uniforms.uGlow2.value.copy(lerpPal('cGlow2', s));
    bgMat.uniforms.uPos.value.set(layout.glowX + smx * 0.05, layout.glowY - smy * 0.05);
    bgMat.uniforms.uTime.value = t;
    plinthMat.color.copy(lerpPal('cPlinth', s));
    rim.color.copy(lerpPal('cRim', s));
    tmp.copy(lerpPal('cRim', s)); orbGlass.attenuationColor.copy(tmp);

    // word: swap at the midpoint of a transition, fade by distance from a whole scene
    const near = Math.round(s);
    if (near !== wordShown) drawWord(near);
    wordMat.opacity = 1 - Math.min(1, Math.abs(s - near) * 2.4);
    word.position.x = L.x * 0.55 + smx * -0.4;
    word.position.y = L.y * 0.9 + 0.1;
    word.scale.setScalar(L.scale * (layout.mobile ? 1.2 : 1));

    // products
    const heroSpin = (1 - k) * scrollY * 0.002;
    const wobble = [0.5, 0.3, 0.55, 0.65];
    products.forEach((p, i) => {
      const d = s - i;
      const w = Math.max(0, 1 - Math.abs(d) * 1.6);
      const e = w * w * (3 - 2 * w);
      p.visible = e > 0.001;
      if (!p.visible) return;
      p.scale.setScalar(Math.max(0.0001, e) * L.scale);
      p.position.set(L.x + d * -1.2, L.y + Math.sin(t * 1.1 + i) * 0.08 + (1 - e) * -0.6, 0);
      p.rotation.y = d * Math.PI * 1.4 + (reduce ? 0.3 : Math.sin(t * 0.35) * wobble[i] + (i === 0 ? heroSpin : 0)) + smx * 0.6;
      p.rotation.x = smy * 0.25;
      p.rotation.z = smx * -0.06;
    });
    studio.position.set(L.x, L.y, 0);
    studio.scale.setScalar(L.scale);
    orbs.forEach(o => {
      const u = o.userData; const a = u.a + t * u.sp;
      o.position.set(Math.cos(a) * u.r, u.y + Math.sin(t * 0.8 + u.a) * 0.18, Math.sin(a) * u.r * 0.6);
    });

    // watch hands keep real time
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000, min = now.getMinutes() + sec / 60, hr = (now.getHours() % 12) + min / 60;
    secHand.rotation.z = -sec / 60 * Math.PI * 2; minHand.rotation.z = -min / 60 * Math.PI * 2; hourHand.rotation.z = -hr / 12 * Math.PI * 2;

    camera.position.x = smx * 0.35; camera.position.y = 0.2 - smy * 0.25;
    camera.lookAt(L.x * 0.15, L.y * 0.2, 0);
    renderer.render(scene, camera);
  }
  frame();
}
