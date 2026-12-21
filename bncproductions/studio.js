/* BNC Productions, studio homepage interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header: blur on scroll, hide on scroll down */
  const hdr = $('#hdr');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('scrolled', y > 30);
    hdr.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    const hero = $('#hero');
    if (hero) hero.style.setProperty('--p', Math.min(1, y / (hero.offsetHeight * 0.9)).toFixed(3));
    $('.hero__line')?.style.setProperty('--p', Math.min(1, y / (innerHeight * 0.9)).toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  const burger = $('#burger');
  burger.onclick = () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  };
  $$('#menu a').forEach(a => a.onclick = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); });

  /* hero: line knot, two colour families, reacts to cursor and scroll */
  const canvas = $('#knot');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const { cos, sin, PI } = Math;
    let paused = reduce, time = 0, last = 0, dx = 0, dy = 0, tx = 0, ty = 0, visible = true;
    const lines = innerWidth < 700 ? 64 : 96, steps = innerWidth < 700 ? 220 : 320;
    const size = () => {
      canvas.width = canvas.height = Math.min(1400, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.75)));
      draw();
    };
    function draw() {
      const w = canvas.width;
      ctx.clearRect(0, 0, w, w);
      ctx.globalCompositeOperation = 'lighter';
      const sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--knotScroll') || 0);
      const a = time * 0.18 + dx + 0.7, tilt = 0.75 + dy + 0.35 * sin(time * 0.41) + sc * 0.9;
      const swell = 0.36 + 0.08 * sin(time * 0.6);
      for (let j = 0; j < lines; j++) {
        const v = 2 * PI * j / lines;
        ctx.beginPath();
        for (let n = 0; n <= steps; n++) {
          const u = n * 2 * PI / steps;
          const r = 1.01 + 0.36 * cos(3 * u + time * 0.4) + swell * cos(v + u * 3);
          const x = r * cos(2 * u + a), y = r * sin(2 * u + a);
          const z = 0.55 * sin(3 * u + time * 0.4) + swell * sin(v + u * 3);
          const h = y * sin(tilt) + z * cos(tilt), s = w * 0.24 / (1 - 0.11 * h);
          ctx.lineTo(w * 0.5 + x * s, w * 0.5 + (y * cos(tilt) - z * sin(tilt)) * s);
        }
        ctx.strokeStyle = j < lines / 2 ? 'rgba(105,72,255,.45)' : 'rgba(255,128,88,.5)';
        ctx.lineWidth = w * 0.001;
        ctx.stroke();
      }
    }
    function render(t) {
      if (paused || !visible) return;
      dx += (tx - dx) * 0.06; dy += (ty - dy) * 0.06;
      if (t - last > 33) { time += 0.036; draw(); last = t; }
      requestAnimationFrame(render);
    }
    const setBtn = () => {
      const b = $('#pause');
      b.textContent = paused ? '▶' : 'Ⅱ';
      b.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
    };
    $('#pause').onclick = () => { paused = !paused; setBtn(); if (!paused) requestAnimationFrame(render); };
    $('#hero').addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 0.7; ty = (e.clientY / innerHeight - 0.5) * 0.5; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !paused) requestAnimationFrame(render); }).observe(canvas);
    addEventListener('scroll', () => document.documentElement.style.setProperty('--knotScroll', Math.min(1, scrollY / innerHeight).toFixed(3)), { passive: true });
    addEventListener('resize', size);
    size(); setBtn();
    if (!paused) requestAnimationFrame(render);
  }

  /* demos */
  const demos = [
    { mode: 'ad', q: 'Pick a product for a 15-second ad.', choices: ['Headphones', 'Perfume', 'Citrus soda'],
      out: [
        [['0 to 3s', '“What touches your ears for eight hours?”'], ['3 to 10s', 'Press the cushion, then show the ear cup turning.'], ['10 to 15s', '“See the fit from every angle.” Cut to the product page.']],
        [['0 to 3s', '“What would golden hour smell like?”'], ['3 to 10s', 'Turn the amber bottle in sunlight. Cut to a spray in slow motion.'], ['10 to 15s', '“Explore Ember.” Show the fragrance notes.']],
        [['0 to 3s', '“Turn your sound on.”'], ['3 to 10s', 'Pull the tab close to the mic. Pour over ice.'], ['10 to 15s', '“Meet Pulp.” Hold on the citrus label.']]
      ],
      vis: [
        { img: 'assets/studio/forma.webp', pos: '42% 50%', cap: 'What touches your ears for 8 hours?' },
        { img: 'assets/studio/ember.webp', pos: '64% 40%', cap: 'What would golden hour smell like?' },
        { img: 'assets/studio/pulp/3.webp', pos: '50% 50%', cap: 'Turn your sound on.' }
      ] },
    { mode: 'lead', q: 'Which inquiry just came in?', choices: ['Ready to launch', 'Early research', 'Existing client'],
      out: [
        [['Lead', '“We need three videos for a launch in two weeks.”'], ['Action', 'Send to sales today. Confirm the product, deadline and budget before quoting.']],
        [['Lead', '“We’re still deciding what to sell.”'], ['Action', 'Offer a planning guide and ask if they want a follow-up once they have a sample.']],
        [['Lead', '“Can I change the last cut?”'], ['Action', 'Route to the project owner with the revision request. Exclude from new sales outreach.']]
      ],
      vis: [
        { tag: 'Hot', score: 92, quote: 'Three launch videos, two weeks, budget approved.' },
        { tag: 'Nurture', score: 38, quote: 'Still choosing a product. No timeline yet.' },
        { tag: 'Client', score: 0, quote: 'Revision request on the last cut.' }
      ] },
    { mode: 'call', q: 'You’re calling after hours. What do you need?', choices: ['Book a visit', 'Ask about rates', 'Talk to a person'],
      out: [
        [['AI', '“Hi, I’m the AI receptionist. What day works for you?”'], ['Then', 'Collect a preferred time and contact details. Wait for calendar confirmation before promising a slot.']],
        [['AI', '“I’m the AI assistant. Which service are you interested in?”'], ['Then', 'Look up approved pricing. If the service needs a custom quote, request a callback.']],
        [['AI', '“I’m the AI assistant. Our team is offline. Would you like a callback?”'], ['Then', 'If the caller agrees, collect their number and preferred time for a human follow-up.']]
      ],
      vis: [{ state: 'Booking · 9:42 PM' }, { state: 'Pricing lookup · 10:15 PM' }, { state: 'Callback queued · 11:03 PM' }] }
  ];
  const tabs = $$('#tabs button'), vis = $('#vis');
  let typeTimer, progTimer;
  function showResult(k, j) {
    const d = demos[k];
    const box = $('#result');
    box.replaceChildren();
    clearTimeout(typeTimer);
    d.out[j].forEach(([t, txt], i) => {
      const p = document.createElement('p');
      p.style.animationDelay = (reduce ? 0 : i * 0.28) + 's';
      p.innerHTML = '<b></b>';
      p.firstChild.textContent = t;
      p.append(' ' + txt);
      box.append(p);
    });
    const v = d.vis[j];
    vis.dataset.mode = d.mode;
    if (d.mode === 'ad') {
      const img = $('#visImg');
      img.src = v.img; img.style.objectPosition = v.pos;
      img.style.transform = 'scale(1.25)';
      requestAnimationFrame(() => requestAnimationFrame(() => img.style.transform = 'scale(1.08)'));
      $('#visCap').textContent = v.cap;
      const bar = $('#visProg');
      clearInterval(progTimer);
      let p = 0; bar.style.width = '0%';
      if (!reduce) progTimer = setInterval(() => { p = (p + 1) % 151; bar.style.width = (p / 1.5) + '%'; }, 100);
      else bar.style.width = '100%';
    } else if (d.mode === 'lead') {
      $('#leadTag').textContent = v.tag;
      $('#leadQuote').textContent = '“' + v.quote + '”';
      $('#leadScore').textContent = v.score ? 'Fit score ' + v.score : 'Existing client, route to owner';
      const m = $('#leadMeter'); m.style.width = '0%';
      setTimeout(() => m.style.width = (v.score || 100) + '%', 60);
    } else {
      clearInterval(progTimer);
      $('#callState').textContent = v.state;
    }
  }
  function pick(k) {
    tabs.forEach((b, i) => b.setAttribute('aria-selected', i === k));
    const d = demos[k];
    $('#question').textContent = d.q;
    const ch = $('#choices');
    ch.replaceChildren();
    d.choices.forEach((c, j) => {
      const b = document.createElement('button');
      b.textContent = c;
      b.onclick = () => { $$('button', ch).forEach(x => x.setAttribute('aria-pressed', x === b)); showResult(k, j); };
      ch.append(b);
    });
    ch.firstChild.click();
  }
  tabs.forEach((b, k) => b.onclick = () => pick(k));
  if (tabs.length) pick(0);

  /* pulp: 24 frame drag to spin, split word follows */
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
      const s = Math.sin(idx / N * Math.PI * 2) * 2;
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
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { load(); setTimeout(spin, 400); o.disconnect(); } }, { threshold: 0.5 }).observe(can);
  }

  /* 3D tilt on study images */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
    });
  }

  /* services accordion: one open at a time */
  $$('#acc details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('#acc details').forEach(o => { if (o !== d) o.open = false; }); }));

  /* reveals */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = ((i % 3) * 0.08) + 's'; io.observe(el); });

  /* audit form (Netlify) */
  const form = $('#auditForm');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.firstChild.textContent = 'Sending… ';
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!r.ok) throw 0;
      form.classList.add('sent');
      form.innerHTML = '<h3>Got it. Thank you.</h3><p>We will look at your ad, landing page and follow-up, then send the 3 to 5 things we would fix first, usually within 48 hours.</p>';
    } catch {
      form.submit();
    }
  });

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
