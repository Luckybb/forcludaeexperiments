/* BNC Productions, interactions (no dependencies) */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: 0.095, smoothWheel: true, wheelMultiplier: 0.95 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      const el = document.querySelector(a.getAttribute('href'));
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -10, duration: 1.4 }); }
    });
  }
  // 3D fallback if the module never starts (old browser, blocked script)
  if (document.getElementById('three')) setTimeout(() => { if (!doc.classList.contains('has-3d')) doc.classList.add('no-webgl'); }, 4000);

  /* ---------- 3D tilt on cards ---------- */
  if (fine && !reduce) {
    $$('.tile, .plan, .pcard, .inc, .sprint, .fit__col').forEach(el => {
      el.classList.add('tilt');
      el.addEventListener('pointermove', e => {
        if (el.classList.contains('reveal') && !el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform .15s ease-out, border-color .4s';
        el.style.transform = `perspective(1100px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(6px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), border-color .4s'; el.style.transform = ''; });
    });
  }

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Split headings into lines of words ---------- */
  $$('[data-split]').forEach(el => {
    const words = [];
    const walk = (node, italic) => {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(t => { if (t.trim()) words.push({ t, italic }); });
        else if (n.nodeType === 1) walk(n, italic || n.tagName === 'EM');
      });
    };
    walk(el, false);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.innerHTML = words.map((w, i) =>
      `<span class="line" aria-hidden="true" style="display:inline-block"><span style="--i:${i}">${w.italic ? `<em>${w.t}</em>` : w.t}</span></span>`
    ).join(' ');
  });

  /* ---------- Statement: words light up with scroll ---------- */
  const st = $('[data-words]');
  const highlight = (st?.dataset.hl || 'creative|problem.|fresh,|tested.').split('|');
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(w =>
      `<span class="w${highlight.includes(w) ? ' hl' : ''}">${w}</span>`).join(' ');
  }
  const stWords = st ? $$('.w', st) : [];

  /* ---------- Reveal on view ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .reveal-up, [data-split], .tile').forEach(el => io.observe(el));

  // hero intro
  requestAnimationFrame(() => {
    const t = $('.hero__title');
    if (t) { t.style.setProperty('--base', '.15s'); setTimeout(() => t.classList.add('in'), 80); }
    $$('.hero .reveal-up').forEach(el => setTimeout(() => el.classList.add('in'), 120));
  });

  /* ---------- Nav: hide on scroll down, mobile menu ---------- */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#mobileMenu');
  let lastY = 0;
  burger?.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open);
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); document.body.style.overflow = '';
  }));

  /* ---------- Cursor, magnetic buttons, spotlight ---------- */
  if (fine && !reduce) {
    const cur = $('.cursor');
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    $$('a, button, summary, label, input[type=range]').forEach(el => {
      el.addEventListener('mouseenter', () => cur.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cur.classList.remove('is-hover'));
    });
    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * .25}px`);
        b.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * .35}px`);
      });
      b.addEventListener('mouseleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
    // parallax hero cards
    const cards = $$('.fcard');
    addEventListener('mousemove', e => {
      const x = e.clientX - innerWidth / 2, y = e.clientY - innerHeight / 2;
      cards.forEach(c => { const d = +c.dataset.depth; c.style.translate = `${-x * d}px ${-y * d}px`; });
    }, { passive: true });
  }
  $$('.spot').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Before / after slider ---------- */
  const ba = $('#baSlider');
  if (ba) {
    const range = $('.ba__range', ba);
    const set = v => ba.style.setProperty('--pos', `${v}%`);
    range.addEventListener('input', () => set(range.value));
    // gentle hint animation once visible
    if (!reduce) {
      const hint = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; hint.disconnect();
        let t = 0; const start = performance.now();
        const anim = now => {
          t = (now - start) / 1600; if (t > 1) { set(50); range.value = 50; return; }
          const v = 50 + Math.sin(t * Math.PI * 2) * 22; set(v); range.value = v;
          requestAnimationFrame(anim);
        };
        setTimeout(() => requestAnimationFrame(anim), 500);
      }, { threshold: .6 });
      hint.observe(ba);
    }
  }

  /* ---------- Scroll-driven: statement, work track, process, nav ---------- */
  const work = $('#work'), track = $('#workTrack'), bar = $('#workBar');
  const steps = $$('.pstep'), procNum = $('#procNum');
  const desktop = () => innerWidth > 860;

  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    // nav
    if (nav && !menu.classList.contains('open')) nav.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;

    // statement words
    if (st) {
      const r = st.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const n = Math.floor(p * stWords.length);
      stWords.forEach((w, i) => w.classList.toggle('on', i < n));
    }

    // horizontal work
    if (work && track && desktop()) {
      const r = work.getBoundingClientRect();
      const total = work.offsetHeight - vh;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const dist = track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (bar) bar.style.width = `${p * 100}%`;
      $$('.wcard', track).forEach(c => {
        const r2 = c.getBoundingClientRect();
        const off = (r2.left + r2.width / 2 - innerWidth / 2) / innerWidth;
        c.style.transform = `rotateY(${(off * -32).toFixed(2)}deg) translateZ(${(-Math.abs(off) * 160).toFixed(1)}px)`;
      });
    }

    // process
    if (steps.length && desktop()) {
      let active = 0;
      steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .55) active = i; });
      steps.forEach((s, i) => s.classList.toggle('active', i === active));
      if (procNum) procNum.textContent = steps[active].dataset.step;
    }
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Blog: reading progress + table of contents ---------- */
  const readBar = $('#readBar'), prose = $('.prose');
  const tocLinks = $$('.post__toc a');
  if (readBar && prose) {
    const upd = () => {
      const r = prose.getBoundingClientRect();
      readBar.style.width = `${Math.min(100, Math.max(0, (innerHeight - r.top) / r.height * 100))}%`;
      let cur = null;
      tocLinks.forEach(l => { const h = document.getElementById(l.hash.slice(1)); if (h && h.getBoundingClientRect().top < 160) cur = l; });
      tocLinks.forEach(l => l.classList.toggle('on', l === cur));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- Audit form (Netlify Forms, AJAX) ---------- */
  const form = $('#auditForm');
  form?.addEventListener('submit', async e => {
    if (!form.checkValidity()) return; // let the browser show messages
    e.preventDefault();
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!res.ok) throw new Error(res.status);
      form.innerHTML = `<div class="sent"><p class="mono kicker">( Received )</p><h3 style="font-size:34px;font-weight:500;letter-spacing:-.03em;margin:0 0 12px">Thanks, your audit is in the queue.</h3><p style="color:var(--mute);margin:0 0 24px">You'll get a short video walkthrough within 48 hours. Want to talk sooner?</p><a class="btn btn--accent" href="https://wa.me/17473364515" target="_blank" rel="noopener">Message us on WhatsApp</a></div>`;
      window.dataLayer?.push({ event: 'audit_submit' });
    } catch {
      btn.disabled = false; btn.innerHTML = 'Try again <span class="arr">→</span>';
      const f = $('.aform__fine', form);
      if (f) f.innerHTML = 'Something went wrong. Please message us on <a href="https://wa.me/17473364515" target="_blank" rel="noopener">WhatsApp</a> instead.';
    }
  });

  /* ---------- Hero shader (WebGL liquid gradient) ---------- */
  const cv = $('#shader');
  if (cv) {
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) { cv.style.background = 'radial-gradient(ellipse at 70% 30%, #1e2bd6, #0d0e0b 70%)'; return; }
    const vs = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
    const fs = `precision highp float;
      uniform vec2 r;uniform float t;uniform vec2 m;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
      void main(){
        vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
        float tt=t*.06;
        vec2 q=vec2(fbm(p*1.4+tt),fbm(p*1.4-tt+3.1));
        vec2 w=vec2(fbm(p*1.8+q*2.2+vec2(1.7,9.2)+tt*1.3),fbm(p*1.8+q*2.2+vec2(8.3,2.8)-tt));
        float f=fbm(p*1.6+w*2.);
        vec2 mm=(m-.5)*vec2(r.x/r.y,1.);
        float glow=exp(-3.5*length(p-vec2(.45,.12)-mm*.15));
        vec3 c=mix(vec3(.05,.055,.045),vec3(.12,.16,.75),smoothstep(.35,.8,f));
        c=mix(c,vec3(.2,.27,1.),smoothstep(.62,.95,f)*.85);
        c=mix(c,vec3(.83,1.,.25),smoothstep(.82,1.05,f+w.x*.15)*.6);
        c+=vec3(.2,.27,1.)*glow*.35*f;
        c*=smoothstep(1.25,.2,length(p-vec2(.35,0.)));
        c*=.9;
        gl_FragColor=vec4(c,1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
    let mx = .5, my = .5, smx = .5, smy = .5;
    addEventListener('mousemove', e => { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; }, { passive: true });
    const scale = Math.min(devicePixelRatio, 1.5) * (innerWidth < 700 ? .5 : .65);
    const size = () => { cv.width = cv.clientWidth * scale; cv.height = cv.clientHeight * scale; gl.viewport(0, 0, cv.width, cv.height); };
    size(); addEventListener('resize', size);
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
    const t0 = performance.now();
    const draw = now => {
      if (visible) {
        smx += (mx - smx) * .04; smy += (my - smy) * .04;
        gl.uniform2f(uR, cv.width, cv.height);
        gl.uniform1f(uT, reduce ? 20 : (now - t0) / 1000 + 20);
        gl.uniform2f(uM, smx, smy);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (!reduce) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
})();
