/* BNC loader: an ASCII robot camera eye that opens, looks around, turns into a star
   and breaks into pixels. Runs in <head>. Exposes window.EyeLoader = { replay(), skip() }. */
(function () {
  var cfg = Object.assign({ speed: 1, once: false, bg: '#0c0907', accent: '#f2804a', cream: '#f3ead8' }, window.EyeLoaderConfig || {});
  var root = document.documentElement;
  var KEY = 'bnc-eyeloader-seen';
  var running = null;

  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function markSeen() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  function done() { document.dispatchEvent(new CustomEvent('eyeloader:done')); }

  var hex = function (h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  var mixc = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  var css = function (c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var eio = function (t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  var RAMP = " .`-':,_^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";
  var CW = 8, CH = 12;
  var T_OPEN = 0.5, T_LOOK = 1.5, T_ZOOM = 3.5, T_MORPH = 4.215, T_SPARK = 4.935, T_DIS = 6.235, DIS = 1.3;
  var LOOK = [[0, 0, 0], [0.12, 0, 0], [0.24, -0.42, 0.02], [0.40, -0.42, 0.02], [0.50, 0.38, -0.04], [0.64, 0.38, -0.04], [0.74, -0.12, -0.16], [0.86, -0.12, -0.16], [1, 0, 0]];

  function start() {
    if (running) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { root.classList.add('eye-loaded', 'eye-static'); done(); return; }
    if (cfg.once && seen()) { root.classList.add('eye-loaded'); done(); return; }

    var BG = hex(cfg.bg), AC = hex(cfg.accent), CR = hex(cfg.cream), WH = [255, 255, 255], BK = [0, 0, 0];
    var deep = mixc(AC, BG, 0.8);
    function ramp(stops) {
      var out = [];
      for (var i = 0; i < 16; i++) {
        var t = i / 15 * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(t));
        out.push(mixc(stops[k], stops[k + 1], t - k));
      }
      return out;
    }
    var RAMPS = [ramp([deep, mixc(AC, BK, 0.38), AC, mixc(AC, WH, 0.5), WH]), ramp([deep, mixc(CR, BG, 0.62), CR, WH])];

    var cover = document.createElement('style');
    cover.textContent = 'html::after{content:"";position:fixed;inset:0;background:' + cfg.bg + ';z-index:2147483646;pointer-events:none}';
    (document.head || root).appendChild(cover);
    var savedOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;display:block;pointer-events:auto;background:transparent';
    var ctx = cv.getContext('2d');
    var frame = document.createElement('canvas'), fx = frame.getContext('2d');
    var rem = document.createElement('canvas'), rx = rem.getContext('2d');
    var atlas = null;

    var dpr = 1, VW = 0, VH = 0, cols = 0, rows = 0, appear, dust, jit;
    var sparks = [];
    var T = 0, last = 0, raf = 0, firstDrawn = false, loadedSent = false, dis = null, jitClock = -1;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      VW = innerWidth; VH = innerHeight;
      [cv, frame, rem].forEach(function (c) { c.width = Math.round(VW * dpr); c.height = Math.round(VH * dpr); });
      cols = Math.ceil(VW / CW); rows = Math.ceil(VH / CH);
      var n = cols * rows;
      appear = new Float32Array(n); dust = new Float32Array(n); jit = new Float32Array(n);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var i = r * cols + c;
        appear[i] = Math.random() * 0.33 + (r / rows) * 0.12;
        dust[i] = Math.random() < 0.55 ? 0.03 + Math.random() * 0.1 : 0;
      }
      sparks = [];
      var count = Math.round(VW * VH / 8000);
      for (var s = 0; s < count; s++) {
        sparks.push({ x: Math.random() * VW, y: Math.random() * VH, size: 7 + 48 * Math.pow(Math.random(), 3.2),
          born: T_SPARK + Math.random() * 0.75 * 1.3, f: 2 + Math.random() * 3, ph: Math.random() * 6.283 });
      }
      buildAtlas();
    }

    function buildAtlas() {
      atlas = document.createElement('canvas');
      atlas.width = Math.round(RAMP.length * CW * dpr); atlas.height = Math.round(32 * CH * dpr);
      var a = atlas.getContext('2d');
      a.font = '600 ' + (11 * dpr) + 'px ui-monospace, Menlo, Consolas, monospace';
      a.textAlign = 'center'; a.textBaseline = 'middle';
      for (var rr = 0; rr < 32; rr++) {
        a.fillStyle = css(RAMPS[rr < 16 ? 0 : 1][rr % 16]);
        for (var k = 1; k < RAMP.length; k++) a.fillText(RAMP[k], (k * CW + CW / 2) * dpr, (rr * CH + CH / 2 + 0.5) * dpr);
      }
    }

    // value noise of the angle, periodic around the circle
    function hash(i, n) { var s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); }
    function anoise(a, n) {
      var u = (a / 6.2832 + 0.5) * n, i = Math.floor(u), f = u - i; f = f * f * (3 - 2 * f);
      return hash(((i % n) + n) % n, n) * (1 - f) + hash((((i + 1) % n) + n) % n, n) * f;
    }

    // per frame eye state
    var S = { open: 0.04, gx: 0, gy: 0, lift: 0, zoom: 1, m: 0, sp: 0, t: 0, unit: 1, cx: 0, cy: 0 };
    var oR = 0, oP = 0, oB = 0; // shade outputs

    function state(t) {
      var open = t < T_OPEN ? 0.04 : 0.04 + 0.96 * eio((t - T_OPEN) / 1);
      var u = clamp((t - T_LOOK) / 2, 0, 1), gx = 0, gy = 0;
      for (var k = 0; k < LOOK.length - 1; k++) {
        if (u >= LOOK[k][0] && u <= LOOK[k + 1][0]) {
          var e = eio((u - LOOK[k][0]) / (LOOK[k + 1][0] - LOOK[k][0] || 1));
          gx = LOOK[k][1] + (LOOK[k + 1][1] - LOOK[k][1]) * e; gy = LOOK[k][2] + (LOOK[k + 1][2] - LOOK[k][2]) * e; break;
        }
      }
      var bt = (t - 2.4) / 0.24;
      if (bt > 0 && bt < 1) open *= 1 - 0.97 * Math.sin(Math.PI * bt);
      S.open = open; S.gx = gx; S.gy = gy; S.lift = 0.06 * Math.max(0, -gy);
      S.zoom = 1 + 0.9 * eio((t - T_ZOOM) / 1.3);
      S.m = eio((t - T_MORPH) / 1.2);
      S.sp = eio((t - T_SPARK) / 1.3);
      S.t = t;
      S.unit = Math.min(VW * 0.37, VH * 0.6) * S.zoom;
      S.cx = VW / 2; S.cy = VH / 2;
    }

    function plate(ex, ey, edgeDist, fade) {
      var band = Math.floor(ey / 0.042) & 1;
      var b = band ? 0.95 : 0.7, p = 0.56;
      if (edgeDist < 0.025) { b += 0.25; p += 0.15; }
      b *= 1 - 0.3 * Math.pow(Math.min(1, Math.abs(ex) / 0.64), 4);
      oR = 0; oP = p; oB = b * fade; return true;
    }

    function shade(ex, ey) {
      var m = S.m, fade = 1 - m, r = Math.sqrt(ex * ex + ey * ey);
      var topE = -(0.5 + S.lift) * S.open, botE = 0.5 * S.open;
      var ix = S.gx * 0.5, iy = S.gy * 0.5, IR = 0.47;
      var dx = ex - ix, dy = ey - iy, d = Math.sqrt(dx * dx + dy * dy);

      // star (morph)
      if (m > 0) {
        var pw = 2 - 1.5 * m, R = IR * (1 - 0.06 * m) * (1 + 0.015 * Math.sin(9 * S.t));
        var v = Math.pow(Math.abs(dx), pw) + Math.pow(Math.abs(dy), pw);
        if (v < Math.pow(R, pw)) {
          var rr = Math.pow(v, 1 / pw) / R;
          var rings = 0.5 + 0.5 * Math.cos(rr * 9 * Math.PI);
          var irisB = 0.74 + 0.22 * rings;
          var starB = 0.62 + 0.35 * (1 - rr) + 0.3 * S.sp;
          oR = 0; oP = 0.5 + 0.22 * (1 - rr) + 0.35 * S.sp; oB = irisB * (1 - m) + starB * m; return true;
        }
      }
      if (fade <= 0.001) return false;

      if (r < 0.6) {
        if (ey < topE) return plate(ex, ey, topE - ey, fade);
        if (ey > botE) return plate(ex, ey, ey - botE, fade);
        var shadow = Math.exp(-(ey - topE) / 0.12);
        if (m === 0 && d < IR) {
          var q = d / IR;
          // catchlights
          var lx = dx / IR + 0.36, ly = dy / IR + 0.36;
          if (Math.abs(lx) < 0.14 && Math.abs(ly) < 0.14 && Math.abs(lx) > 0.011 && Math.abs(ly) > 0.011) { oR = 1; oP = 1; oB = 1; return true; }
          var ddx = dx / IR - 0.3, ddy = dy / IR - 0.28;
          if (ddx * ddx + ddy * ddy < 0.0036) { oR = 1; oP = 1; oB = 1; return true; }
          var pr = 0.39 * IR * (1 + 0.05 * Math.sin(S.t * 1.6));
          if (d < pr) { oR = 0; oP = 0.1; oB = 0.02; return true; }
          var a = Math.atan2(dy, dx);
          var rg = 0.5 + 0.5 * Math.cos(q * 9 * Math.PI);
          var fib = 0.5 * anoise(a, 24) + 0.3 * anoise(a, 48) + 0.2 * anoise(a, 96);
          var col = 0.25 * Math.exp(-Math.pow((q - 0.6) / 0.06, 2));
          var lim = q > 0.9 ? 0.55 : 1, np = q < 0.5 ? 0.9 : 1, li = 1 + 0.15 * (dy / IR);
          oR = 0; oP = 0.58 + 0.2 * (1 - q) + 0.08 * rg;
          oB = clamp((0.74 + 0.22 * rg + 0.12 * fib + col) * lim * np * li * (1 - 0.55 * shadow), 0, 1);
          return true;
        }
        var rim = Math.exp(-Math.pow((r - 0.6) / 0.03, 2));
        oR = 0; oP = 0.12 + 0.3 * rim; oB = (0.13 + 0.45 * rim) * (1 - 0.5 * Math.exp(-(ey - topE) / 0.1)) * fade; return true;
      }
      // plate bars outside the socket
      if (Math.abs(ex) < 0.64) {
        if (ey <= topE && ey > topE - 0.17) return plate(ex, ey, topE - ey, fade);
        if (ey >= botE && ey < botE + 0.17) return plate(ex, ey, ey - botE, fade);
      }
      if (r < 0.67) { oR = 0; oP = 0.08; oB = 0.22 * fade; return true; }
      var qx = ex * ex, qy = (ey / 0.74) * (ey / 0.74), sq = qx * qx + qy * qy;
      if (sq < 1) {
        var bx = Math.abs(ex) - 0.82, by = Math.abs(ey) - 0.47, bd = Math.sqrt(bx * bx + by * by);
        if (bd < 0.025) { oR = 1; oP = 0.9; oB = 0.85 * fade; return true; }
        if (bd < 0.055) { oR = 1; oP = 0.25; oB = 0.2 * fade; return true; }
        var dome = 1 - 0.32 * sq * sq, light = 1 - 0.12 * ey;
        var seam = Math.abs(Math.abs(ex) - 0.74) < 0.012 ? 0.45 : 1, outline = sq > 0.92 ? 0.55 : 1;
        oR = 1; oP = 0.6 + 0.2 * dome; oB = 0.95 * dome * light * seam * outline * fade; return true;
      }
      return false;
    }

    function drawGrid() {
      var w = frame.width, h = frame.height;
      fx.globalAlpha = 1; fx.shadowBlur = 0;
      fx.fillStyle = cfg.bg; fx.fillRect(0, 0, w, h);
      var tick = Math.floor(T * 12);
      if (tick !== jitClock) { jitClock = tick; for (var j = 0; j < jit.length; j++) jit[j] = (Math.random() * 2 - 1) * 0.08; }
      var sw = CW * dpr, sh = CH * dpr, unit = S.unit, dustK = S.sp > 0 ? 0.5 : 1;
      for (var r = 0; r < rows; r++) {
        var py = r * CH + CH / 2, ey = (py - S.cy) / unit, odd = r & 1;
        for (var c = 0; c < cols; c++) {
          var i = r * cols + c;
          var fa = clamp((T - appear[i]) / 0.15, 0, 1);
          if (fa <= 0) continue;
          var ex = (c * CW + CW / 2 - S.cx) / unit, b, rid, pos;
          if (shade(ex, ey)) { b = oB; rid = oR; pos = oP; }
          else if (dust[i] > 0) { b = dust[i] * dustK; rid = 1; pos = 0.05; }
          else continue;
          b += jit[i]; if (odd) b *= 0.84;
          b = clamp(b, 0, 1);
          var ci = Math.round(b * 91);
          if (ci <= 0) continue;
          var row = rid * 16 + clamp(Math.round(pos * 15), 0, 15);
          fx.globalAlpha = fa * (0.3 + 0.7 * b);
          fx.drawImage(atlas, ci * sw, row * sh, sw, sh, c * sw, r * sh, sw, sh);
        }
      }
      fx.globalAlpha = 1;
      // sparkles
      if (T >= T_SPARK) {
        var warm = [255, 230, 207];
        fx.textAlign = 'center'; fx.textBaseline = 'middle';
        for (var s = 0; s < sparks.length; s++) {
          var sp = sparks[s], age = T - sp.born;
          if (age <= 0) continue;
          var fin = clamp(age / 0.25, 0, 1), tw = 0.65 + 0.35 * Math.sin(age * sp.f * 6.283 + sp.ph);
          var col = css(mixc(AC, warm, clamp(age / 0.9, 0, 1)));
          var fs = sp.size * (0.75 + 0.25 * tw) * fin;
          if (fs < 1) continue;
          fx.globalAlpha = fin * tw; fx.fillStyle = col; fx.shadowColor = col; fx.shadowBlur = (4 + 0.35 * sp.size) * dpr;
          fx.font = (fs * dpr) + 'px system-ui, "Segoe UI Symbol", sans-serif';
          fx.fillText('\u2726', sp.x * dpr, sp.y * dpr);
        }
        fx.shadowBlur = 0; fx.globalAlpha = 1;
      }
      // progress bar
      if (T >= T_MORPH) {
        var pa = clamp((T - T_MORPH) / 0.2, 0, 1), pf = eio((T - T_MORPH) / (T_DIS - T_MORPH));
        var tw2 = Math.min(260, VW * 0.5);
        fx.globalAlpha = pa; fx.fillStyle = css(deep); fx.fillRect(16 * dpr, (VH - 42) * dpr, tw2 * dpr, 4 * dpr);
        fx.fillStyle = cfg.accent; fx.fillRect(16 * dpr, (VH - 42) * dpr, tw2 * pf * dpr, 4 * dpr);
        fx.globalAlpha = 1;
      }
    }

    function startDissolve() {
      cv.style.pointerEvents = 'none';
      rx.clearRect(0, 0, rem.width, rem.height); rx.drawImage(frame, 0, 0);
      var img = rx.getImageData(0, 0, rem.width, rem.height).data;
      var B = 12, bc = Math.ceil(VW / B), br = Math.ceil(VH / B);
      var seeds = sparks.map(function (s) { return [s.x, s.y, s.size]; });
      seeds.push([VW / 2, VH / 2, S.unit * 1.9 / S.zoom * 0.47 * 2.2]);
      var blocks = [], maxd = 1;
      for (var y = 0; y < br; y++) for (var x = 0; x < bc; x++) {
        var px = x * B + B / 2, py = y * B + B / 2, best = 1e9;
        for (var k = 0; k < seeds.length; k++) {
          var sd = seeds[k], dd = Math.sqrt((px - sd[0]) * (px - sd[0]) + (py - sd[1]) * (py - sd[1]));
          var e = Math.max(0, dd - 1.2 * sd[2]) / (1 + sd[2] / 30);
          if (e < best) best = e;
        }
        if (best > maxd) maxd = best;
        blocks.push({ x: x * B, y: y * B, d: best });
      }
      blocks.forEach(function (b) { b.delay = (0.72 * b.d / maxd + 0.15 * Math.random()) * DIS; });
      blocks.sort(function (a, b) { return a.delay - b.delay; });
      sparks.forEach(function (s) { s.burst = 0.15 * Math.random() * DIS; s.done = false; });
      dis = { t0: T, img: img, blocks: blocks, idx: 0, parts: [] };
    }

    function sample(x, y) {
      var W = rem.width, H = rem.height, acc = [0, 0, 0], pts = [[6, 6], [2, 2], [10, 2], [2, 10], [10, 10]];
      for (var k = 0; k < 5; k++) {
        var sx = clamp(Math.round((x + pts[k][0]) * dpr), 0, W - 1), sy = clamp(Math.round((y + pts[k][1]) * dpr), 0, H - 1), o = (sy * W + sx) * 4;
        acc[0] += dis.img[o]; acc[1] += dis.img[o + 1]; acc[2] += dis.img[o + 2];
      }
      return [acc[0] / 5, acc[1] / 5, acc[2] / 5];
    }

    function stepDissolve(dt) {
      var e = T - dis.t0, B = 12, P = dis.parts;
      while (dis.idx < dis.blocks.length && dis.blocks[dis.idx].delay <= e) {
        var b = dis.blocks[dis.idx++];
        rx.clearRect(b.x * dpr, b.y * dpr, B * dpr + 1, B * dpr + 1);
        var c = sample(b.x, b.y), lum = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
        if (lum > 0.32) {
          var split = lum > 0.62, n = split ? 4 : 1, s = split ? B / 2 : B;
          for (var k = 0; k < n; k++) P.push({ x: b.x + (split ? (k & 1) * s : 0), y: b.y + (split ? (k >> 1) * s : 0), s: s,
            vx: (Math.random() * 2 - 1) * 140, vy: -60 - Math.random() * 220, life: 1, col: css(c), glow: false });
        }
      }
      sparks.forEach(function (sp) {
        if (sp.done || e < sp.burst) return; sp.done = true;
        var n = Math.round(6 + sp.size / 5);
        for (var k = 0; k < n; k++) P.push({ x: sp.x, y: sp.y, s: 2 + Math.random() * 3, vx: (Math.random() * 2 - 1) * 160, vy: -60 - Math.random() * 240,
          life: 1, col: Math.random() < 0.5 ? '#ffffff' : '#ffc9a8', glow: true });
      });
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0 || p.y > VH + 40) P.splice(i, 1);
      }
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(rem, 0, 0);
      if (e < DIS * 0.6) {
        for (var g = 0; g < 3; g++) {
          var gh = (6 + Math.random() * 26) * dpr, gy = Math.random() * (cv.height - gh), sh = (10 + Math.random() * 40) * dpr * (Math.random() < 0.5 ? -1 : 1);
          ctx.drawImage(rem, 0, gy, rem.width, gh, sh, gy, rem.width, gh);
        }
      }
      for (var j = 0; j < P.length; j++) {
        var q = P[j];
        ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.col;
        if (q.glow) { ctx.shadowColor = q.col; ctx.shadowBlur = 8 * dpr; } else ctx.shadowBlur = 0;
        ctx.fillRect(q.x * dpr, q.y * dpr, q.s * dpr, q.s * dpr);
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      if (!loadedSent && e >= DIS * 0.25) { loadedSent = true; root.classList.add('eye-loaded'); }
      if (e >= DIS && P.length === 0) finish();
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      var dt = last ? Math.min(0.1, (now - last) / 1000) * cfg.speed : 0;
      last = now; T += dt;
      if (!dis && T >= T_DIS) startDissolve();
      if (dis) { stepDissolve(dt); return; }
      state(T); drawGrid();
      ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(frame, 0, 0);
      if (!firstDrawn) { firstDrawn = true; if (cover.parentNode) cover.parentNode.removeChild(cover); }
    }

    function skip() { if (!dis && T < T_DIS) T = T_DIS; }
    function onInput() { skip(); }
    function onResize() { if (!dis) size(); }

    function finish() {
      cancelAnimationFrame(raf);
      removeEventListener('pointerdown', onInput, true); removeEventListener('keydown', onInput, true); removeEventListener('resize', onResize);
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      if (cover.parentNode) cover.parentNode.removeChild(cover);
      root.style.overflow = savedOverflow;
      if (!loadedSent) root.classList.add('eye-loaded');
      dis = null; atlas = null; appear = dust = jit = null; sparks = [];
      frame.width = frame.height = rem.width = rem.height = 0;
      running = null; markSeen(); done();
    }

    running = { skip: skip };
    addEventListener('pointerdown', onInput, true); addEventListener('keydown', onInput, true); addEventListener('resize', onResize);
    var go = function () {
      if (go.ran) return; go.ran = true;
      size(); root.appendChild(cv); raf = requestAnimationFrame(loop);
    };
    var fr = document.fonts && document.fonts.ready;
    if (fr) fr.then(go, go);
    setTimeout(go, 300);
  }

  window.EyeLoader = {
    replay: function () { if (running) return; root.classList.remove('eye-loaded', 'eye-static'); start(); },
    skip: function () { if (running) running.skip(); },
  };
  start();
})();
