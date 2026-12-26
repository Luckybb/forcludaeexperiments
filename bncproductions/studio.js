/* BNC Productions, studio homepage interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- header ---------- */
  const hdr = $('#hdr');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('scrolled', y > 30);
    hdr.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    $('.hero__line')?.style.setProperty('--p', Math.min(1, y / (innerHeight * 0.9)).toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // sliding lime pill behind nav links: follows hover, rests on the section in view
  const nav = $('.hdr__nav');
  if (nav) {
    const pill = document.createElement('span');
    pill.className = 'hdr__pill';
    nav.prepend(pill);
    const links = $$('a', nav);
    let active = null;
    const moveTo = a => {
      links.forEach(l => l.classList.toggle('on', l === a));
      if (!a) { pill.style.opacity = 0; return; }
      pill.style.opacity = 1;
      pill.style.left = a.offsetLeft + 'px';
      pill.style.width = a.offsetWidth + 'px';
    };
    links.forEach(a => {
      a.addEventListener('mouseenter', () => moveTo(a));
      a.addEventListener('focus', () => moveTo(a));
    });
    nav.addEventListener('mouseleave', () => moveTo(active));
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const secs = [...document.querySelectorAll('main section')];
    const spy = () => {
      const y = innerHeight * 0.4; let cur = null;
      secs.forEach(s => { if (s.getBoundingClientRect().top <= y) cur = s; });
      const a = cur && cur.id ? map.get(cur.id) || null : null;
      if (a !== active) { active = a; if (!nav.matches(':hover')) moveTo(active); }
    };
    addEventListener('scroll', spy, { passive: true }); spy();
  }

  const burger = $('#burger');
  burger.onclick = () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  };
  $$('#menu a').forEach(a => a.onclick = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); });

  /* ---------- custom cursor + magnetic buttons ---------- */
  if (fine && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('#cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), lab = $('#cursorLabel');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px)`;
      const t = e.target.closest('[data-cursor]');
      const link = e.target.closest('a,button,summary,label,input');
      if (t && !(link && link !== t && t.contains(link) && !link.closest('.wall'))) { cur.classList.add('is-label'); cur.classList.remove('is-link'); lab.textContent = t.dataset.cursor; }
      else { cur.classList.remove('is-label'); cur.classList.toggle('is-link', !!link); }
    }, { passive: true });
    addEventListener('pointerdown', () => cur.classList.add('is-down'));
    addEventListener('pointerup', () => cur.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => cur.style.opacity = 0);
    document.addEventListener('mouseenter', () => cur.style.opacity = 1);
    (function loop() {
      rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
    $$('.magnet').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => el.style.transform = '');
    });
  }

  /* ---------- hero headline letters ---------- */
  $$('.hero__h .ln > span').forEach(span => {
    if (span.querySelector('em')) return;
    const words = span.textContent.split(' ');
    span.innerHTML = words.map(w => [...w].map(c => `<span class="ch">${c}</span>`).join('')).join(' ');
  });

  /* ---------- hero knot: click to reshape, drag to turn, swatches recolor ---------- */
  const canvas = $('#knot');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const { cos, sin, PI } = Math;
    const SHAPES = [[2, 3, 0.36], [3, 2, 0.3], [2, 5, 0.26], [1, 4, 0.34]];
    const PALS = [['rgba(224,122,63,.42)', 'rgba(143,165,139,.55)'], ['rgba(255,106,61,.5)', 'rgba(255,210,63,.42)'], ['rgba(239,230,216,.34)', 'rgba(143,165,139,.5)']];
    let shape = 0, cur = { p: 2, q: 3, a: 0.36 }, pal = 0;
    let paused = reduce, time = 0, last = 0, dx = 0, dy = 0, tx = 0, ty = 0, spinV = 0, rot = 0, visible = true, drag = null;
    const lines = innerWidth < 700 ? 60 : 92, steps = innerWidth < 700 ? 220 : 320;
    const size = () => { canvas.width = canvas.height = Math.min(1400, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.75))); draw(); };
    function draw() {
      const w = canvas.width;
      ctx.clearRect(0, 0, w, w);
      ctx.globalCompositeOperation = 'lighter';
      const t = SHAPES[shape];
      cur.p = lerp(cur.p, t[0], 0.06); cur.q = lerp(cur.q, t[1], 0.06); cur.a = lerp(cur.a, t[2], 0.06);
      const sc = Math.min(1, scrollY / innerHeight);
      const a = time * 0.18 + dx + rot + 0.7, tilt = 0.75 + dy + 0.35 * sin(time * 0.41) + sc * 0.9;
      const swell = cur.a + 0.08 * sin(time * 0.6);
      for (let j = 0; j < lines; j++) {
        const v = 2 * PI * j / lines;
        ctx.beginPath();
        for (let n = 0; n <= steps; n++) {
          const u = n * 2 * PI / steps;
          const r = 1.01 + 0.36 * cos(cur.q * u + time * 0.4) + swell * cos(v + u * cur.q);
          const x = r * cos(cur.p * u + a), y = r * sin(cur.p * u + a);
          const z = 0.55 * sin(cur.q * u + time * 0.4) + swell * sin(v + u * cur.q);
          const h = y * sin(tilt) + z * cos(tilt), s = w * 0.24 / (1 - 0.11 * h);
          ctx.lineTo(w * 0.5 + x * s, w * 0.5 + (y * cos(tilt) - z * sin(tilt)) * s);
        }
        ctx.strokeStyle = j < lines / 2 ? PALS[pal][1] : PALS[pal][0];
        ctx.lineWidth = w * 0.001;
        ctx.stroke();
      }
    }
    function render(t) {
      if (paused || !visible) return;
      dx = lerp(dx, tx, 0.06); dy = lerp(dy, ty, 0.06);
      rot += spinV; spinV *= 0.94;
      if (t - last > 33) { time += 0.036; draw(); last = t; }
      requestAnimationFrame(render);
    }
    const kick = () => { if (paused) { let n = 40; const f = () => { draw(); if (--n) requestAnimationFrame(f); }; f(); } };
    const setBtn = () => { const b = $('#pause'); b.textContent = paused ? '▶' : 'Ⅱ'; b.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion'); };
    $('#pause').onclick = () => { paused = !paused; setBtn(); if (!paused) requestAnimationFrame(render); };
    $('#hero').addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 0.7; ty = (e.clientY / innerHeight - 0.5) * 0.5; });
    let moved = false;
    canvas.addEventListener('pointerdown', e => { drag = e.clientX; moved = false; });
    addEventListener('pointermove', e => { if (drag === null) return; const d = e.clientX - drag; if (Math.abs(d) > 3) moved = true; spinV = d * 0.002; rot += d * 0.004; drag = e.clientX; });
    addEventListener('pointerup', () => drag = null);
    canvas.addEventListener('click', () => {
      if (moved) return;
      shape = (shape + 1) % SHAPES.length;
      spinV = 0.06;
      $('#shapeName').textContent = 'Shape 0' + (shape + 1) + ' · click it';
      kick();
    });
    $$('#swatches button').forEach((b, i) => b.onclick = () => {
      pal = i;
      $$('#swatches button').forEach(x => x.setAttribute('aria-pressed', x === b));
      kick();
    });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !paused) requestAnimationFrame(render); }).observe(canvas);
    addEventListener('resize', size);
    size(); setBtn();
    if (!paused) requestAnimationFrame(render);
  }

  /* ---------- ticker: scroll velocity drives it, drag to scrub ---------- */
  const track = $('#tickerTrack');
  if (track) {
    let x = 0, v = 1, sy = scrollY, held = null;
    const tick = () => {
      const dy = scrollY - sy; sy = scrollY;
      const base = reduce ? 0 : 0.9;
      v = lerp(v, base + Math.abs(dy) * 0.25, 0.08);
      if (held === null) x -= v;
      const half = track.scrollWidth / 2;
      if (x <= -half) x += half; if (x > 0) x -= half;
      track.style.transform = `translateX(${x}px)`;
      $$('em', track).forEach(e => e.style.transform = `rotate(${x * 0.6}deg)`);
      requestAnimationFrame(tick);
    };
    const tk = $('#ticker');
    tk.addEventListener('pointerdown', e => { held = e.clientX; tk.setPointerCapture(e.pointerId); });
    tk.addEventListener('pointermove', e => { if (held === null) return; x += e.clientX - held; held = e.clientX; });
    tk.addEventListener('pointerup', () => held = null);
    tk.addEventListener('pointercancel', () => held = null);
    tick();
  }

  /* ---------- demos ---------- */
  const PRODUCTS = [
    { name: 'Headphones', img: 'assets/studio/forma.webp', pos: '40% 50%', fit: 'cover', bg: '#0b1bd8', brand: 'forma.audio', av: 'F', sticker: '8h comfort',
      hooks: ['Do your headphones hurt by 3 pm?', '8 hours. Zero ear ache.', 'POV: your last call ends and your ears feel fine'],
      mid: 'Press the cushion, then turn the ear cup to the light.', end: '“See the fit from every angle.” Cut to the product page.' },
    { name: 'Perfume', img: 'assets/studio/ember.webp', pos: '64% 45%', fit: 'cover', bg: '#2a0d02', brand: 'ember.scent', av: 'E', sticker: 'New',
      hooks: ['What does golden hour smell like?', 'Warm amber. Zero sweetness.', 'POV: someone asks what you are wearing'],
      mid: 'Turn the amber bottle in sunlight. Cut to a slow motion spray.', end: '“Explore Ember.” Show the three fragrance notes.' },
    { name: 'Citrus soda', img: 'assets/studio/pulp/3.webp', pos: '50% 55%', fit: 'contain', bg: '#ff6a1f', brand: 'pulp.drinks', av: 'P', sticker: '0g sugar',
      hooks: ['Sound on?', 'Real orange. Real pulp.', 'POV: a can that tastes like actual fruit'],
      mid: 'Pull the tab close to the mic. Pour over ice.', end: '“Meet Pulp.” Hold on the citrus label.' }
  ];
  const HOOKS = ['Question', 'Bold claim', 'POV'];
  const FMTS = [['story', 'Story 9:16', 'Swipe up'], ['feed', 'Feed 4:5', 'Shop now'], ['square', 'Square 1:1', 'Learn more']];
  const ad = { p: 0, h: 1, f: 0 };

  const LEADS = {
    q: 'Which inquiry just came in?', choices: ['Ready to launch', 'Early research', 'Existing client'],
    out: [
      [['Lead', '“We need three videos for a launch in two weeks.”'], ['Action', 'Send to sales today. Confirm the product, deadline and budget before quoting.']],
      [['Lead', '“We are still deciding what to sell.”'], ['Action', 'Offer a planning guide and ask if they want a follow-up once they have a sample.']],
      [['Lead', '“Can I change the last cut?”'], ['Action', 'Route to the project owner with the revision request. Exclude from new sales outreach.']]
    ],
    vis: [
      { tag: 'Hot', score: 81, quote: 'Three launch videos, two weeks. Budget not discussed yet.', route: 'Sales, today' },
      { tag: 'Nurture', score: 38, quote: 'Still choosing a product. No timeline yet.', route: 'Email guide' },
      { tag: 'Client', score: 0, quote: 'Revision request on the last cut.', route: 'Project owner' }
    ]
  };
  const CALLS = {
    q: 'You are calling after hours. What do you need?', choices: ['Book a visit', 'Ask about rates', 'Talk to a person'],
    out: [
      [['Caller', '“Hi, can I come in on Thursday?”'], ['AI', '“Of course. Morning or afternoon works better for you?”'], ['Then', 'Collect a preferred time and contact details. Wait for calendar confirmation before promising a slot.']],
      [['Caller', '“How much is a product shoot?”'], ['AI', '“Product shoots are quoted per set, after a free audit of your current photos. Want a callback tomorrow to price yours?”'], ['Then', 'Share only published starting prices. Anything custom becomes a callback, never an invented number.']],
      [['Caller', '“I would rather talk to someone.”'], ['AI', '“Our team is offline right now. Would you like a callback first thing tomorrow?”'], ['Then', 'If the caller agrees, collect their number and preferred time for a human follow-up.']]
    ],
    vis: ['Booking · 9:42 PM', 'Pricing lookup · 10:15 PM', 'Callback queued · 11:03 PM']
  };

  const tabs = $$('#tabs button'), vis = $('#vis'), box = $('#result'), chips = $('#choices'), sub = $('#sub');
  let progTimer, mode = 0, callSel = 0;
  const lines = (arr, stagger = 0.28) => {
    box.replaceChildren();
    arr.forEach(([t, txt], i) => {
      const p = document.createElement('p');
      p.style.animationDelay = (reduce ? 0 : i * stagger) + 's';
      const b = document.createElement('b'); b.textContent = t;
      p.append(b, ' ' + txt);
      box.append(p);
    });
  };
  const chipRow = (el, items, sel, on, label) => {
    el.replaceChildren();
    if (label) { const l = document.createElement('span'); l.className = 'chips__lab'; l.textContent = label; el.append(l); }
    items.forEach((c, j) => {
      const b = document.createElement('button');
      b.textContent = c;
      b.setAttribute('aria-pressed', j === sel);
      b.onclick = () => { $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); on(j); };
      el.append(b);
    });
  };
  function renderAd() {
    const P = PRODUCTS[ad.p], F = FMTS[ad.f];
    $('#phone').dataset.fmt = F[0];
    const live = $('#liveAd');
    live.style.background = P.bg;
    const img = $('#visImg');
    if (!img.src.endsWith(P.img)) img.src = P.img;
    img.style.objectFit = P.fit; img.style.objectPosition = P.pos;
    img.style.transform = 'scale(1.18)';
    requestAnimationFrame(() => requestAnimationFrame(() => img.style.transform = P.fit === 'contain' ? 'scale(.92) rotate(6deg)' : 'scale(1.04)'));
    $('#visBrand').textContent = P.brand; $('#visAv').textContent = P.av;
    $('#visSticker').textContent = P.sticker;
    $('#visCta').textContent = F[2];
    const cap = $('#visCap'); cap.replaceChildren();
    P.hooks[ad.h].split(' ').forEach((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.style.animationDelay = (i * 0.07) + 's'; s.textContent = w; cap.append(s, ' '); });
    lines([['0 to 3s', '“' + P.hooks[ad.h] + '”'], ['3 to 10s', P.mid], ['10 to 15s', P.end], ['Format', F[1] + ', CTA “' + F[2] + '”']]);
    clearInterval(progTimer);
    const bar = $('#visProg'); let p = 0; bar.style.width = '0%';
    if (!reduce) progTimer = setInterval(() => { p = (p + 1) % 151; bar.style.width = (p / 1.5) + '%'; }, 100);
    else bar.style.width = '100%';
  }
  function pick(k) {
    mode = k;
    tabs.forEach((b, i) => b.setAttribute('aria-selected', i === k));
    clearInterval(progTimer);
    if (k === 0) {
      vis.dataset.mode = 'ad';
      $('#question').textContent = 'Pick a product, a hook and a format.';
      chipRow(chips, PRODUCTS.map(p => p.name), ad.p, j => { ad.p = j; renderAd(); });
      sub.replaceChildren();
      const r1 = document.createElement('div'), r2 = document.createElement('div');
      r1.className = r2.className = 'chips';
      sub.append(r1, r2);
      sub.style.display = 'grid'; sub.style.gap = '8px';
      chipRow(r1, HOOKS, ad.h, j => { ad.h = j; renderAd(); }, 'Hook');
      chipRow(r2, FMTS.map(f => f[1]), ad.f, j => { ad.f = j; renderAd(); }, 'Format');
      renderAd();
    } else if (k === 1) {
      vis.dataset.mode = 'lead';
      sub.replaceChildren();
      $('#question').textContent = LEADS.q;
      const show = j => {
        lines(LEADS.out[j]);
        const v = LEADS.vis[j];
        $('#leadTag').textContent = v.tag;
        $('#leadQuote').textContent = '“' + v.quote + '”';
        $('#leadScore').textContent = v.score ? 'Fit score ' + v.score : 'Existing client';
        $('#leadRoute').textContent = v.route;
        const m = $('#leadMeter'); m.style.width = '0%';
        setTimeout(() => m.style.width = (v.score || 100) + '%', 60);
      };
      chipRow(chips, LEADS.choices, 0, show); show(0);
    } else {
      vis.dataset.mode = 'call';
      sub.replaceChildren();
      $('#question').textContent = CALLS.q;
      const show = j => {
        callSel = j;
        $('.call').classList.remove('on');
        $('#callState').textContent = 'Incoming call · tap to answer';
        box.replaceChildren();
        const p = document.createElement('p'); p.style.opacity = 1; p.style.animation = 'none';
        p.textContent = 'Tap the call button to hear how the AI receptionist handles it.';
        p.style.color = 'rgba(239,230,216,.55)';
        box.append(p);
      };
      chipRow(chips, CALLS.choices, 0, show); show(0);
    }
  }
  $('#callBtn').onclick = () => {
    const c = $('.call');
    if (c.classList.contains('on')) { c.classList.remove('on'); $('#callState').textContent = 'Call ended'; return; }
    c.classList.add('on');
    $('#callState').textContent = CALLS.vis[callSel];
    lines(CALLS.out[callSel], 0.9);
  };
  tabs.forEach((b, k) => b.onclick = () => pick(k));
  if (tabs.length) pick(0);

  /* ---------- ad wall: drag with inertia, arrows, flip cards ---------- */
  const wall = $('#wall'), wt = $('#wallTrack');
  if (wall) {
    let x = 0, target = 0, start = null, sx = 0, vel = 0, lastX = 0, dragged = false;
    const max = () => Math.max(0, wt.scrollWidth - wall.clientWidth);
    const clamp = v => Math.max(-max(), Math.min(0, v));
    wall.addEventListener('pointerdown', e => { start = e.clientX; sx = target; lastX = e.clientX; vel = 0; dragged = false; wall.classList.add('drag'); });
    addEventListener('pointermove', e => {
      if (start === null) return;
      const d = e.clientX - start;
      if (Math.abs(d) > 6) dragged = true;
      vel = e.clientX - lastX; lastX = e.clientX;
      target = clamp(sx + d);
    });
    addEventListener('pointerup', () => { if (start === null) return; start = null; wall.classList.remove('drag'); target = clamp(target + vel * 12); });
    wall.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); target = clamp(target - e.deltaX); } }, { passive: false });
    const step = () => (wt.children[0]?.offsetWidth || 320) + 22;
    $('#wallNext').onclick = () => target = clamp(target - step());
    $('#wallPrev').onclick = () => target = clamp(target + step());
    (function loop() {
      x = lerp(x, target, reduce ? 1 : 0.12);
      wt.style.transform = `translateX(${x}px)`;
      requestAnimationFrame(loop);
    })();
    $$('.card', wt).forEach(c => {
      c.addEventListener('click', () => { if (!dragged) c.classList.toggle('flip'); });
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.classList.toggle('flip'); } });
    });
    // native-feel captions on the UGC card
    const caps = $$('.ugc__caps span');
    if (caps.length && !reduce) { let i = 0; setInterval(() => { caps.forEach((s, j) => s.classList.toggle('on', j <= i)); i = (i + 1) % (caps.length + 3); }, 380); }
    else caps.forEach(s => s.classList.add('on'));
    // POV caption as highlighted lines
    $$('.ad__pov').forEach(p => { const t = p.textContent; p.textContent = ''; const s = document.createElement('span'); s.textContent = t; p.append(s); });
  }

  /* ---------- pulp: drag to spin, recolor backdrop ---------- */
  const can = $('#can');
  if (can) {
    const img = $('img', can), N = 24, frames = [];
    let idx = 0, x = null, moved = false, timer;
    const load = () => { if (frames.length) return; for (let i = 0; i < N; i++) { const a = new Image(); a.src = 'assets/studio/pulp/' + i + '.webp'; frames.push(a); } };
    const word = $('.pulp__word');
    const show = i => {
      load();
      idx = ((i % N) + N) % N;
      const a = frames[idx];
      if (a.complete && a.naturalWidth) img.src = a.src; else a.onload = () => { if (frames[idx] === a) img.src = a.src; };
      const s = Math.sin(idx / N * Math.PI * 2) * 3;
      word.children[0].style.setProperty('--sx', (-s) + '%');
      word.children[1].style.setProperty('--sx', s + '%');
    };
    const spin = () => {
      clearInterval(timer);
      if (reduce) { show(idx + 3); return; }
      let n = N;
      timer = setInterval(() => { show(idx + 1); if (!--n) clearInterval(timer); }, 46);
    };
    can.onpointerdown = e => { clearInterval(timer); load(); x = e.clientX; moved = false; can.setPointerCapture(e.pointerId); };
    can.onpointermove = e => { if (x === null) return; const n = Math.trunc((e.clientX - x) / 12); if (n) { moved = true; show(idx + n); x += 12 * n; } };
    can.onpointerup = can.onpointercancel = () => x = null;
    can.onclick = e => { if (!moved || !e.detail) spin(); };
    can.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(idx + (e.key === 'ArrowLeft' ? -1 : 1)); } };
    $('#spinBtn').onclick = spin;
    const INK = { '#ff6a1f': '#fbe6c8', '#8fa58b': '#efe6d8', '#efe6d8': '#e07a3f', '#1b1410': '#ff6a1f' };
    $$('#flavors button').forEach(b => b.onclick = () => {
      const c = b.style.getPropertyValue('--c').trim();
      $('#pulp').style.setProperty('--pulp', c);
      $('#pulp').style.setProperty('--pulpInk', INK[c] || '#fff');
      $$('#flavors button').forEach(x => x.setAttribute('aria-pressed', x === b));
      spin();
    });
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { load(); setTimeout(spin, 400); o.disconnect(); } }, { threshold: 0.5 }).observe(can);
  }

  /* ---------- services: one open at a time, image follows cursor ---------- */
  const acc = $$('#acc details');
  acc.forEach(d => d.addEventListener('toggle', () => { if (d.open) acc.forEach(o => { if (o !== d) o.open = false; }); }));
  const fl = $('#svcFloat');
  if (fl && fine) {
    const fimg = $('img', fl);
    let fx = 0, fy = 0, tx2 = 0, ty2 = 0, on = false;
    acc.forEach(d => {
      const s = $('summary', d);
      s.addEventListener('mouseenter', () => { fimg.src = d.dataset.img; fl.classList.add('on'); on = true; });
      s.addEventListener('mouseleave', () => { fl.classList.remove('on'); on = false; });
    });
    addEventListener('pointermove', e => { tx2 = e.clientX + 150; ty2 = e.clientY; }, { passive: true });
    (function loop() {
      fx = lerp(fx, tx2, 0.14); fy = lerp(fy, ty2, 0.14);
      fl.style.left = fx + 'px'; fl.style.top = fy + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- process: autoplay steps ---------- */
  const FLOW = [
    ['Free audit', 'A review of your ad, landing page and follow-up, with the 3 to 5 changes that matter most, in plain words.', ['3 to 5 fixes', 'Loom walkthrough', '48 hours']],
    ['Brief', 'Your reviews, competitors and best sellers become hooks, scripts and a clear list of what to build first.', ['Hook bank', 'Scripts', 'Shot list']],
    ['Build', 'AI handles volume. We handle taste, accuracy and claims. You approve everything on one shared board.', ['Statics', 'UGC style video', 'Product pages']],
    ['Improve', 'Each month we keep what worked, retire what did not and build the next batch around the winners.', ['Creative report', 'New variants', 'Monthly call']]
  ];
  const fsteps = $$('.flow__steps button');
  if (fsteps.length) {
    let cur2 = 0, t0 = performance.now(), hold = false;
    const DUR = 5200;
    const set = k => {
      cur2 = k; t0 = performance.now();
      fsteps.forEach((b, i) => { b.setAttribute('aria-selected', i === k); $('i', b).style.width = '0'; });
      const [t, p, l] = FLOW[k];
      $('#flowNum').textContent = '0' + (k + 1);
      const copy = $('.flow__copy'); copy.classList.remove('in'); void copy.offsetWidth; copy.classList.add('in');
      $('#flowTitle').textContent = t; $('#flowText').textContent = p;
      $('#flowList').replaceChildren(...l.map(x => { const li = document.createElement('li'); li.textContent = x; return li; }));
    };
    fsteps.forEach((b, i) => b.onclick = () => set(i));
    const flow = $('#flow');
    flow.addEventListener('mouseenter', () => hold = true);
    flow.addEventListener('mouseleave', () => { hold = false; t0 = performance.now() - parseFloat($('i', fsteps[cur2]).style.width || 0) / 100 * DUR; });
    let inView = false;
    new IntersectionObserver(([e]) => inView = e.isIntersecting).observe(flow);
    const loop = now => {
      if (!reduce && inView && !hold) {
        const p = (now - t0) / DUR;
        $('i', fsteps[cur2]).style.width = Math.min(100, p * 100) + '%';
        if (p >= 1) set((cur2 + 1) % FLOW.length);
      } else if (!inView) t0 = now - parseFloat($('i', fsteps[cur2]).style.width || 0) / 100 * DUR;
      requestAnimationFrame(loop);
    };
    set(0); requestAnimationFrame(loop);
  }

  /* ---------- pricing finder ---------- */
  const need = $('#need');
  if (need) {
    const plans = $$('#plans .plan');
    const upd = () => {
      const n = +need.value;
      $('#needOut').textContent = n;
      need.style.setProperty('--fill', ((n - need.min) / (need.max - need.min) * 100) + '%');
      const p = plans.find(pl => n <= +pl.dataset.max) || plans[plans.length - 1];
      plans.forEach(pl => pl.classList.toggle('pick', pl === p));
      const name = $('h3', p).textContent;
      $('#needTip').innerHTML = n <= 6 ? 'Start with the <b>$490 sprint</b>, then decide.' : `<b>${name}</b> fits best.`;
    };
    need.addEventListener('input', upd); upd();
  }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = ((i % 3) * 0.08) + 's'; io.observe(el); });

  /* ---------- form progress + submit ---------- */
  const form = $('#auditForm');
  if (form) {
    const req = $$('input[required]', form);
    const prog = () => {
      const n = req.filter(i => i.value.trim() && i.checkValidity()).length;
      $('#formStep').textContent = n + ' / ' + req.length;
      $('#formBar').style.width = (n / req.length * 100) + '%';
    };
    form.addEventListener('input', prog); prog();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('button[type=submit]', form);
      btn.disabled = true; btn.firstChild.textContent = 'Sending… ';
      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
        if (!r.ok) throw 0;
        form.classList.add('sent');
        form.innerHTML = '<h3>Got it. Thank you.</h3><p>We will look at your ad, landing page and follow-up, then send the 3 to 5 things we would fix first, usually within 48 hours.</p>';
      } catch { form.submit(); }
    });
  }

  /* ---------- footer wordmark reacts to cursor ---------- */
  const fw = $('#ftrWord');
  if (fw) {
    const em = $('em', fw);
    const txt = fw.firstChild.textContent;
    fw.firstChild.remove();
    const letters = [...txt].map(c => { const s = document.createElement('span'); s.className = 'fl'; s.textContent = c; return s; });
    fw.prepend(...letters);
    if (fine && !reduce) {
      fw.addEventListener('pointermove', e => letters.forEach(l => {
        const r = l.getBoundingClientRect();
        const d = (e.clientX - (r.left + r.width / 2)) / r.width;
        const k = Math.max(0, 1 - Math.abs(d) / 1.6);
        l.style.transform = `translateY(${-k * 18}%) skewX(${-d * k * 8}deg)`;
        l.style.color = k > 0.6 ? 'var(--bone)' : '';
      }));
      fw.addEventListener('pointerleave', () => letters.forEach(l => { l.style.transform = ''; l.style.color = ''; }));
    }
    void em;
  }
  $('#toTop').onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();

document.querySelectorAll('[data-plan]').forEach(a => a.addEventListener('click', () => {
  const f = document.getElementById('planField'); if (f) f.value = a.dataset.plan;
  const h = document.querySelector('.form__head h3'); if (h) h.textContent = 'Free audit + ' + a.dataset.plan;
}));

(() => {
  const lb = document.getElementById('lb'); if (!lb) return;
  const img = document.getElementById('lbImg'), t = document.getElementById('lbT');
  document.querySelectorAll('button.case').forEach(c => c.addEventListener('click', () => {
    img.src = c.dataset.full; img.alt = c.dataset.title + ' full board'; t.textContent = c.dataset.title; lb.showModal(); lb.scrollTop = 0;
  }));
  lb.querySelector('.lb__x').onclick = () => lb.close();
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
})();
