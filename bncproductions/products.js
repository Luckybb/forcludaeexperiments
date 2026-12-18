// Studio product kit: code built renders used by the hero and the still generator.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

export async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load('400 100px Anton'),
      document.fonts.load('500 100px Newsreader'),
      document.fonts.load('italic 400 100px Newsreader'),
      document.fonts.load('600 40px Archivo'),
    ]);
  } catch (e) { /* draw with fallbacks */ }
}

/* ---------- studio lighting: softboxes and long strip lights ---------- */
export function makeEnv(renderer, warm = 1) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0a0807, side: THREE.BackSide })));
  const panel = (w, h, k, pos, look, tint = [1, 1, 1]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.material.color.setRGB(k * tint[0], k * tint[1], k * tint[2]);
    m.position.set(...pos); m.lookAt(...look); s.add(m);
  };
  panel(10, 6, 3.2, [0, 10, 2], [0, 0, 0]);                      // top softbox
  panel(1.2, 14, 7, [-8, 1, 3], [0, 0, 0]);                       // left strip
  panel(0.7, 14, 5, [8, 1, -1], [0, 0, 0], [1, 0.92 * warm, 0.8]); // right warm strip
  panel(12, 3, 0.9, [0, -2, 10], [0, 0, 0]);                      // front fill
  panel(0.5, 10, 4, [3, 2, -9], [0, 0, 0]);                       // back rim
  panel(6, 2, 1.4, [0, -8, 0], [0, 0, 0], [1, 0.85, 0.7]);        // floor bounce
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  return tex;
}

/* ---------- helpers ---------- */
function profile() {
  const p = [];
  const api = {
    m(r, y) { p.push(new THREE.Vector2(r, y)); return api; },
    l(r, y, n = 1) { const a = p[p.length - 1]; for (let i = 1; i <= n; i++) p.push(new THREE.Vector2(a.x + (r - a.x) * i / n, a.y + (y - a.y) * i / n)); return api; },
    q(cr, cy, r, y, n = 14) {
      const a = p[p.length - 1];
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        p.push(new THREE.Vector2(u * u * a.x + 2 * u * t * cr + t * t * r, u * u * a.y + 2 * u * t * cy + t * t * y));
      }
      return api;
    },
    get: () => p,
  };
  return api;
}
const lathe = (pts, seg = 128) => { const g = new THREE.LatheGeometry(pts, seg); g.computeVertexNormals(); return g; };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function spaced(x, text, cx, y, track) {
  x.letterSpacing = track + 'px';
  const w = x.measureText(text).width - track;
  x.textAlign = 'left'; x.fillText(text, cx - w / 2, y);
  x.letterSpacing = '0px';
}

/* ---------- materials ---------- */
const M = {
  gold: () => new THREE.MeshPhysicalMaterial({ color: '#e0b36a', metalness: 1, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
  lacquer: (c = '#0d0b0a') => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03 }),
  rubber: (c = '#141210') => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#555') }),
  glass: (att, dist, extra = {}) => new THREE.MeshPhysicalMaterial({
    color: '#ffffff', metalness: 0, roughness: 0.03, transmission: 1, thickness: 1, ior: 1.5,
    attenuationColor: new THREE.Color(att), attenuationDistance: dist, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.15, ...extra,
  }),
};

/* ---------- serum dropper bottle ---------- */
function serum() {
  const g = new THREE.Group();
  const body = profile().m(0, 0).l(0.33, 0).q(0.4, 0, 0.4, 0.07).l(0.4, 0.9, 6).q(0.4, 1.08, 0.16, 1.12).l(0.155, 1.2).l(0, 1.2).get();
  const glass = new THREE.Mesh(lathe(body), M.glass('#d9822e', 1.1, { thickness: 0.9, dispersion: 1.5 }));
  g.add(glass);
  const collar = profile().m(0, 1.12).l(0.17, 1.12).q(0.195, 1.12, 0.195, 1.145).l(0.195, 1.33, 4).q(0.195, 1.35, 0.17, 1.35).l(0, 1.35).get();
  const c = new THREE.Mesh(lathe(collar), M.gold()); g.add(c);
  // ribs on the collar
  const ribs = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.198, 0.012, 96, 1, true), M.gold());
  for (let i = 0; i < 4; i++) { const r = ribs.clone(); r.position.y = 1.17 + i * 0.045; g.add(r); }
  const bulb = profile().m(0, 1.35).l(0.13, 1.35).l(0.13, 1.45, 3).q(0.15, 1.62, 0.07, 1.74).q(0.03, 1.79, 0, 1.79).get();
  g.add(new THREE.Mesh(lathe(bulb), M.rubber()));
  const label = canvasTex(1320, 400, (x, w, h) => {
    x.fillStyle = '#f3ece0'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(30,20,12,.35)'; x.lineWidth = 2; x.strokeRect(18, 18, w - 36, h - 36);
    x.fillStyle = '#1b130d';
    x.font = '500 150px Newsreader, Georgia, serif'; spaced(x, 'LUMI', w / 2, 210, 22);
    x.font = '600 25px Archivo, Arial, sans-serif'; spaced(x, 'VITAMIN C 15%  ·  BRIGHTENING SERUM', w / 2, 270, 5);
    x.fillStyle = '#b5541c'; x.fillRect(w / 2 - 40, 300, 80, 3);
    x.fillStyle = '#1b130d'; x.font = '500 22px Archivo, Arial, sans-serif'; spaced(x, '30 ML  /  1.0 FL OZ', w / 2, 345, 4);
    x.fillStyle = 'rgba(27,19,13,.4)';
    for (let i = 0; i < 9; i++) x.fillRect(70, 110 + i * 22, 140 + ((i * 37) % 70), 7);
    for (let i = 0; i < 26; i++) x.fillRect(w - 230 + i * 6, 150, i % 3 ? 2 : 4, 110);
  });
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.404, 0.404, 0.52, 128, 1, true, -Math.PI * 0.62, Math.PI * 1.24),
    new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.3, side: THREE.DoubleSide }));
  lab.position.y = 0.47; g.add(lab);
  g.position.y = -0.9;
  const wrap = new THREE.Group(); wrap.add(g);
  return { group: wrap, len: 1.8 };
}

/* ---------- aluminium can ---------- */
function can() {
  const g = new THREE.Group();
  const p = profile().m(0, 0.05).q(0.12, -0.01, 0.24, 0.0).q(0.3, 0.005, 0.33, 0.1).l(0.33, 1.04, 6).q(0.33, 1.1, 0.28, 1.18).l(0.272, 1.205).q(0.282, 1.222, 0.268, 1.232).l(0.25, 1.224).l(0, 1.214).get();
  g.add(new THREE.Mesh(lathe(p), new THREE.MeshPhysicalMaterial({ color: '#d9d9d6', metalness: 1, roughness: 0.22 })));
  const sleeve = canvasTex(1408, 640, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2532f'); gr.addColorStop(1, '#d93a1f');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,215,90,.16)';
    for (let i = 0; i < 70; i++) { const r = 4 + ((i * 53) % 18); x.beginPath(); x.arc((i * 211) % w, (i * 137) % h, r, 0, 7); x.fill(); }
    x.fillStyle = '#ffd84d'; x.font = '400 250px Anton, Impact, sans-serif'; spaced(x, 'FIZZ', w / 2, 420, 6);
    x.fillStyle = '#fff4e4'; x.font = '700 30px Archivo, Arial, sans-serif'; spaced(x, 'SPARKLING', w / 2, 140, 12);
    x.font = '600 26px Archivo, Arial, sans-serif'; spaced(x, 'BLOOD ORANGE  ·  ZERO SUGAR', w / 2, 495, 6);
    x.fillStyle = '#7d1b0d'; x.fillRect(0, h - 70, w, 70);
    x.fillStyle = '#ffd84d'; x.font = '600 22px Archivo, Arial, sans-serif'; spaced(x, '12 FL OZ  (355 ML)', w / 2, h - 27, 6);
    x.fillStyle = 'rgba(255,244,228,.55)';
    for (let i = 0; i < 10; i++) x.fillRect(80, 170 + i * 24, 150 - ((i * 29) % 60), 7);
  });
  const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.3315, 0.3315, 0.9, 128, 1, true, Math.PI, Math.PI * 2),
    new THREE.MeshPhysicalMaterial({ map: sleeve, metalness: 0.25, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }));
  sl.position.y = 0.6; g.add(sl);
  // tab
  const tab = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.012, 0.2, 2, 0.006), new THREE.MeshPhysicalMaterial({ color: '#c9c9c4', metalness: 1, roughness: 0.25 }));
  tab.position.set(0, 1.235, 0.05); g.add(tab);
  g.position.y = -0.62;
  const wrap = new THREE.Group(); wrap.add(g);
  return { group: wrap, len: 1.24 };
}

/* ---------- perfume flacon ---------- */
function perfume() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.96, 1.02, 0.44, 8, 0.1), M.glass('#f7a3b5', 2.6, { thickness: 1.4, dispersion: 4, ior: 1.52 }));
  body.position.y = 0.51; g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 48), M.gold()); neck.position.y = 1.06; g.add(neck);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 64), M.gold()); ring.position.y = 1.11; g.add(ring);
  const cap = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.44, 0.42, 6, 0.06), M.lacquer()); cap.position.y = 1.35; g.add(cap);
  const label = canvasTex(640, 360, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.fillStyle = '#f1cf86';
    x.font = '500 170px Newsreader, Georgia, serif'; spaced(x, 'NOIR', w / 2, 210, 18);
    x.font = '600 26px Archivo, Arial, sans-serif'; spaced(x, 'EAU DE PARFUM', w / 2, 275, 10);
    x.fillRect(w / 2 - 50, 300, 100, 2);
    x.font = '500 20px Archivo, Arial, sans-serif'; spaced(x, '50 ML', w / 2, 335, 6);
  });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.35), new THREE.MeshStandardMaterial({ map: label, transparent: true, metalness: 0.9, roughness: 0.28 }));
  lab.position.set(0, 0.52, 0.222); g.add(lab);
  g.position.y = -0.78;
  const wrap = new THREE.Group(); wrap.add(g);
  return { group: wrap, len: 1.57 };
}

/* ---------- accents ---------- */
function leaf(c = '#5b8a37') {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.3, 0.22, 0.26, 0.75, 0, 1.05); s.bezierCurveTo(-0.26, 0.75, -0.3, 0.22, 0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 32 });
  geo.translate(0, -0.5, 0);
  const pos = geo.attributes.position; // gentle fold along the midrib
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + Math.abs(pos.getX(i)) * 0.35 - Math.pow(pos.getY(i), 2) * 0.12);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, sheen: 0.5, sheenColor: new THREE.Color('#b8e08a'), side: THREE.DoubleSide }));
}
function drop() {
  const geo = new THREE.SphereGeometry(0.5, 64, 48); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) * 2; if (y > 0) { const k = 1 - Math.pow(y, 1.2) * 0.82; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } p.setY(i, p.getY(i) * (y > 0 ? 1.7 : 1)); }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, M.glass('#ffe6c8', 3, { thickness: 0.6, ior: 1.33, clearcoat: 0 }));
}
function ice() {
  return new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.34, 0.34, 4, 0.06), M.glass('#d8efff', 1.6, { roughness: 0.14, thickness: 0.6, ior: 1.31, clearcoat: 0.3 }));
}
function orange() {
  const top = canvasTex(512, 512, (x, w) => {
    const c = w / 2; x.fillStyle = '#f39a2b'; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill();
    x.fillStyle = '#fff1d6'; x.beginPath(); x.arc(c, c, c * 0.9, 0, 7); x.fill();
    for (let i = 0; i < 10; i++) {
      const a0 = i / 10 * Math.PI * 2 + 0.04, a1 = (i + 1) / 10 * Math.PI * 2 - 0.04;
      const gr = x.createRadialGradient(c, c, 10, c, c, c * 0.86); gr.addColorStop(0, '#ff7a2a'); gr.addColorStop(1, '#e2431e');
      x.fillStyle = gr; x.beginPath(); x.moveTo(c + Math.cos((a0 + a1) / 2) * 14, c + Math.sin((a0 + a1) / 2) * 14); x.arc(c, c, c * 0.86, a0, a1); x.closePath(); x.fill();
    }
  });
  const side = new THREE.MeshPhysicalMaterial({ color: '#f08a1f', roughness: 0.5 });
  const face = new THREE.MeshPhysicalMaterial({ map: top, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  return new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 64), [side, face, face]);
}
const orb = (gold = true) => new THREE.Mesh(new THREE.SphereGeometry(0.12, 48, 32), gold ? M.gold() : M.lacquer());

/* ---------- catalog ---------- */
export function makeProduct(name) {
  if (name === 'serum') {
    const p = serum();
    p.accents = [
      { mesh: leaf(), off: [-1.45, 0.95, 0.4], rot: [0.4, 0.2, 0.9], s: 0.62, spin: 0.25 },
      { mesh: leaf('#6a9a3f'), off: [1.55, -0.95, 0.9], rot: [-0.3, 0.6, -2.2], s: 0.48, spin: -0.3 },
      { mesh: drop(), off: [0.95, 0.9, 1.2], rot: [0, 0, 0.5], s: 0.16, spin: 0.4 },
      { mesh: drop(), off: [-1.0, -0.75, 1.4], rot: [0, 0, -0.3], s: 0.11, spin: -0.4 },
    ];
    return p;
  }
  if (name === 'can') {
    const p = can();
    p.accents = [
      { mesh: ice(), off: [-1.25, 0.85, 0.6], rot: [0.5, 0.6, 0.2], s: 1, spin: 0.35 },
      { mesh: ice(), off: [1.2, -0.95, 1.0], rot: [0.2, 0.9, 0.7], s: 0.75, spin: -0.4 },
      { mesh: orange(), off: [1.25, 0.8, 0.2], rot: [1.25, 0.2, 0.4], s: 1, spin: 0.2 },
    ];
    return p;
  }
  const p = perfume();
  p.accents = [
    { mesh: orb(), off: [-1.2, 0.8, 0.8], rot: [0, 0, 0], s: 1.2, spin: 0 },
    { mesh: orb(false), off: [1.1, -0.85, 1.1], rot: [0, 0, 0], s: 0.9, spin: 0 },
    { mesh: orb(), off: [1.05, 0.95, -0.3], rot: [0, 0, 0], s: 0.6, spin: 0 },
    { mesh: leaf('#2e2a26'), off: [-1.15, -0.9, 0.3], rot: [0.5, 0.4, 2.4], s: 0.45, spin: 0.25 },
  ];
  return p;
}
