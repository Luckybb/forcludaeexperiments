// Scroll ribbon: a strip of ad creative cards sweeps around the viewer in 3D, then lands in a grid.
import * as THREE from 'three';

const WORK = [
  { title: 'Lumi Skincare', img: 'serum-sun', chip: 'META · 4:5', hook: '3 drops.|14 days.', cta: 'Shop now', ink: '#17110c' },
  { title: 'Fizz Sparkling', img: 'can-tomato', chip: 'TIKTOK · 9:16', hook: 'Zero sugar.|All fizz.', cta: 'Try it', ink: '#fff4e4' },
  { title: 'Noir Parfum', img: 'perfume-ink', chip: 'STORY · 9:16', hook: 'After|dark.', cta: 'Discover', ink: '#f3e2c4' },
  { title: 'Lumi Skincare', img: 'serum-sage', chip: 'AMAZON A+', hook: 'Clean actives.|Nothing else.', cta: 'Buy now', ink: '#17110c' },
  { title: 'Fizz Sparkling', img: 'can-navy', chip: 'META · 1:1', hook: 'Cold. Loud.|Orange.', cta: 'Shop now', ink: '#fff4e4' },
  { title: 'Noir Parfum', img: 'perfume-blush', chip: 'CAROUSEL 1/5', hook: 'Now in|50ml.', cta: 'Discover', ink: '#17110c' },
  { title: 'Fizz Sparkling', img: 'can-sun', chip: 'STATIC', hook: 'Summer|in a can.', cta: 'Grab one', ink: '#17110c' },
  { title: 'Lumi Skincare', img: 'serum-ink', chip: 'REELS · 9:16', hook: 'Your glow,|on schedule.', cta: 'Shop now', ink: '#f3e2c4' },
];

const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const out = (t) => 1 - (1 - t) ** 3;
const span = (p, a, b) => clamp((p - a) / (b - a));

const track = $('reel'), canvas = $('reelgl');
if (track && canvas && !document.documentElement.classList.contains('no-webgl')) init();

function init() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { track.classList.add('reel--static'); return; }
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const FOV = 35, camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ---------- rail ---------- */
  let PATH_L = 1;
  const SAMPLES = 1200, pathP = [], pathT = [];
  const PH0 = -1.5, PH1 = Math.PI * 2 + 1.35;
  function buildPath() {
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * 0.561, 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63, -depth));
    }
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    path.arcLengthDivisions = 1500;
    PATH_L = path.getLength(); pathP.length = pathT.length = 0;
    for (let i = 0; i <= SAMPLES; i++) { const u = i / SAMPLES; pathP.push(path.getPointAt(u)); pathT.push(path.getTangentAt(u)); }
  }
  const at = (s, op, ot) => {
    const f = clamp(s / PATH_L) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(f)), k = f - i;
    op.lerpVectors(pathP[i], pathP[i + 1], k); ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
  };

  /* ---------- cards ---------- */
  const CARD_W = 2.1, CARD_H = 1.32, GAP = 0.03, STEP = CARD_W + GAP, NX = 28, NY = 3;
  const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const fs = `uniform sampler2D map;uniform float aspect,ready,radius,time,seed;varying vec2 vUv;
  void main(){
    vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
    float px=fwidth(d),a=1.-smoothstep(-px,px,d);
    if(a<.01)discard;
    vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
    float z=1.-.035*(.5+.5*sin(time*.35+seed*1.7));
    vec2 drift=vec2(sin(time*.21+seed),cos(time*.17+seed))*.008;
    vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*z+.5+drift).rgb,ready);
    float edge=smoothstep(-.012-px,-.012,d);
    gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
  }`;

  function drawCard(w, img) {
    const c = document.createElement('canvas'); c.width = 1280; c.height = Math.round(1280 * CARD_H / CARD_W);
    const x = c.getContext('2d'), W = c.width, H = c.height;
    const ia = img.width / img.height, ca = W / H;
    let sw = img.width, sh = img.height, sx = 0, sy = 0;
    if (ia > ca) { sw = img.height * ca; sx = (img.width - sw) / 2; } else { sh = img.width / ca; sy = (img.height - sh) / 2; }
    x.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    // chip
    x.font = '500 22px "IBM Plex Mono", monospace';
    const cw = x.measureText(w.chip).width + 36;
    x.fillStyle = 'rgba(12,9,7,.72)'; roundRect(x, 36, 34, cw, 44, 22); x.fill();
    x.fillStyle = '#f4f1ea'; x.fillText(w.chip, 54, 64);
    // hook
    x.fillStyle = w.ink; x.font = '400 92px Anton, Impact, sans-serif';
    const lines = w.hook.split('|');
    lines.forEach((l, i) => x.fillText(l.toUpperCase(), 40, H - 70 - (lines.length - 1 - i) * 96 - 24));
    x.font = '600 22px "Inter Tight", Arial, sans-serif'; x.globalAlpha = 0.8;
    x.fillText(w.title.toUpperCase() + '  ·  CONCEPT', 42, H - 38); x.globalAlpha = 1;
    // cta
    x.font = '600 24px "Inter Tight", Arial, sans-serif';
    const tw = x.measureText(w.cta + '  →').width + 44;
    x.fillStyle = w.ink; roundRect(x, W - tw - 36, H - 92, tw, 56, 28); x.fill();
    x.fillStyle = w.ink === '#17110c' ? '#f4f1ea' : '#17110c'; x.fillText(w.cta + '  →', W - tw - 14, H - 55);
    return c;
  }
  function roundRect(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }

  const cards = WORK.map((w, i) => {
    const tex = new THREE.Texture();
    tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const mat = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, side: THREE.DoubleSide,
      uniforms: { map: { value: tex }, aspect: { value: CARD_W / CARD_H }, ready: { value: 0 }, radius: { value: 0.018 }, time: { value: 0 }, seed: { value: i * 1.37 } } });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
    const img = new Image(); img.decoding = 'async'; img.src = `assets/reel/${w.img}.jpg`;
    img.onload = async () => {
      try { await document.fonts.load('400 92px Anton'); await document.fonts.load('600 24px "Inter Tight"'); } catch (e) {}
      tex.image = drawCard(w, img); tex.needsUpdate = true; mat.uniforms.ready.value = 1;
    };
    return { i, title: w.title, geo, mat, mesh, rect: null };
  });

  /* ---------- layout ---------- */
  const GZ = 8;
  let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = 0.3153;
  function resize() {
    W = innerWidth; H = innerHeight; asp = W / H;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false);
    camera.aspect = asp; camera.fov = asp < 16 / 9 ? Math.atan(0.561 / asp) * 360 / Math.PI : FOV; camera.updateProjectionMatrix();
    tanH = Math.tan(camera.fov * Math.PI / 360);
    cols = asp < 0.9 ? 2 : 3; rows = asp < 0.9 ? 3 : 2;
  }
  addEventListener('resize', resize); resize(); buildPath();
  function grid(i) {
    const vh = 2 * GZ * tanH, vw = vh * asp, gw = vw * (cols === 3 ? 0.74 : 0.88), gap = gw * 0.017;
    const cw = (gw - gap * (cols - 1)) / cols, ch = cw / (CARD_W / CARD_H), gh = ch * rows + gap * 1.6 * (rows - 1);
    const c = i % cols, r = Math.floor(i / cols);
    return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + gap * 1.6), w: cw, h: ch, vw, vh, c, r };
  }

  /* ---------- scroll ---------- */
  let target = 0, p = 0, visible = false;
  const readScroll = () => {
    const r = track.getBoundingClientRect();
    target = clamp(-r.top / (track.offsetHeight - innerHeight));
  };
  addEventListener('scroll', readScroll, { passive: true }); readScroll();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '200px' }).observe(track);

  /* ---------- pose ---------- */
  const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
  function poseRibbon(c, head) {
    const pos = c.geo.attributes.position, centre = head - c.i * STEP;
    for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix, lu = ix / NX - 0.5, lv = 0.5 - iy / NY;
      at(centre + lu * CARD_W, op, ot);
      up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
      vp.copy(op).addScaledVector(up, lv * CARD_H);
      pos.setXYZ(k, vp.x, vp.y, vp.z);
    }
    pos.needsUpdate = true;
  }
  function poseGrid(c, q) {
    const g = grid(c.i), pos = c.geo.attributes.position;
    const dx = (g.c - (cols - 1) / 2) * 1.2, dy = g.r < rows / 2 ? 1 : -1;
    const ox = dx * g.vw * 0.62 * (1 - q), oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q), tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix, x = (ix / NX - 0.5) * g.w, y = (0.5 - iy / NY) * g.h;
      pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * 0.6 * Math.sin(ix / NX * Math.PI));
    }
    pos.needsUpdate = true;
    c.rect = g;
  }

  const RIB_A = 0.14, RIB_B = 0.63;
  const l1 = $('l1'), l2 = $('l2'), cap = $('cap'), rule = $('rule');
  const intros = ['hint', 'cross', 'glow'].map($).filter(Boolean);
  function render(time) {
    const pp = p;
    const rise = 1 - out(span(pp, 0, 0.12));
    const run = mix(-50, 76, span(pp, 0, 0.58));
    l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
    l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
    cap.style.opacity = 1 - span(pp, 0.52, 0.57);
    cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
    const intro = 1 - span(pp, 0, 0.05);
    intros.forEach((el) => (el.style.opacity = intro));
    rule.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
    const pr = span(pp, RIB_A, RIB_B), head = mix(0, PATH_L + cards.length * STEP, pr);
    for (const c of cards) {
      c.mat.uniforms.time.value = time;
      const s = head - c.i * STEP, end = PATH_L - CARD_W;
      if (s < end) {
        c.mesh.visible = s > CARD_W; c.rect = null;
        if (c.mesh.visible) poseRibbon(c, head);
      } else if (c.i < cols * rows) {
        const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP)), q = out(span(pp, st, st + 0.13));
        c.mesh.visible = q > 0.001;
        if (c.mesh.visible) poseGrid(c, q);
      } else { c.mesh.visible = false; c.rect = null; }
    }
    renderer.render(scene, camera);
  }

  /* ---------- hover ---------- */
  const nameEl = $('name');
  $('reelStage').addEventListener('pointermove', (e) => {
    let hit = null;
    if (p > 0.86) {
      const nx = e.clientX / W - 0.5, ny = 0.5 - e.clientY / H;
      for (const c of cards) { const g = c.rect; if (!g) continue; const x = nx * g.vw, y = ny * g.vh; if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) hit = c; }
    }
    nameEl.style.opacity = hit ? 1 : 0;
    if (hit) { nameEl.textContent = hit.title + ' · concept'; nameEl.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`; }
  });

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let lastP = -1;
  function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    p += (target - p) * 0.09;
    if (Math.abs(target - p) < 0.00005) p = target;
    render(clock.getElapsedTime());
    lastP = p;
  }
  loop();
}
