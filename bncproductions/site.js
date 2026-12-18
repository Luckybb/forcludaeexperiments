/* BNC Productions, homepage behaviour (no dependencies besides optional Lenis) */
(function () {
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- wordmark fit: cap height and edge to edge ink ---------- */
  var word = $('.word');
  var mc = document.createElement('canvas').getContext('2d');
  function fitWord() {
    if (!word) return;
    var spans = $$('span', word);
    var VW = root.clientWidth;
    var portrait = VW <= 819 && innerWidth / innerHeight <= 1;
    var u = portrait ? VW / 390 : VW / 1440;
    var x0 = portrait ? 16 : 45 * u, x1 = portrait ? VW - 16 : 1403 * u;
    var capH = portrait ? (VW - 32) * 364 / 1360 : 364 * u;
    var capTop = portrait ? 70 : 79 * u;
    var gap = (portrait ? 7 : 24) * (portrait ? VW / 390 : u);
    mc.font = '400 100px Anton';
    var text = spans.map(function (s) { return s.textContent; }).join('');
    var capR = mc.measureText('H').actualBoundingBoxAscent / 100 || 0.73;
    var mw = mc.measureText(text);
    var asc = (mw.fontBoundingBoxAscent || 117) / 100, desc = (mw.fontBoundingBoxDescent || 33) / 100;
    var F = capH / capR;
    var half = (F - (asc + desc) * F) / 2;
    var offset = half + asc * F - capR * F;
    word.style.fontSize = F + 'px';
    word.style.top = (capTop - offset) + 'px';
    var ink = spans.map(function (s) {
      var m = mc.measureText(s.textContent);
      return { start: -m.actualBoundingBoxLeft * F / 100, w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * F / 100 };
    });
    var sum = ink.reduce(function (a, b) { return a + b.w; }, 0);
    var k = (x1 - x0 - gap * (spans.length - 1)) / sum;
    var x = x0;
    spans.forEach(function (s, i) {
      s.style.left = (x - ink[i].start * k) + 'px';
      s.style.transform = 'scaleX(' + k + ')';
      x += ink[i].w * k + gap;
    });
    if (portrait) root.style.setProperty('--covers-top', (capTop + 0.82 * capH) + 'px');
    else root.style.removeProperty('--covers-top');
  }
  fitWord();
  if (document.fonts && document.fonts.load) document.fonts.load('100px Anton').then(fitWord, fitWord);
  addEventListener('resize', fitWord);

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  function startLenis() {
    if (lenis || !window.Lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  document.addEventListener('eyeloader:done', startLenis);
  if (!window.EyeLoader) startLenis();
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el, { offset: 0 }); else el.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- reveals ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* ---------- service row preview ---------- */
  var fl = $('#svcFloat');
  if (fl && matchMedia('(hover: hover)').matches) {
    var img = $('img', fl), fx = 0, fy = 0, tx = 0, ty = 0, on = false;
    $$('.svc a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { img.src = a.dataset.img; fl.classList.add('on'); on = true; });
      a.addEventListener('mouseleave', function () { fl.classList.remove('on'); on = false; });
    });
    addEventListener('mousemove', function (e) { tx = e.clientX + 170; ty = e.clientY; });
    (function tick() {
      fx += (tx - fx) * 0.15; fy += (ty - fy) * 0.15;
      if (on) fl.style.left = fx + 'px', fl.style.top = fy + 'px';
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- audit form (Netlify, AJAX) ---------- */
  var form = $('#auditForm');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('button[type="submit"]', form);
    btn.disabled = true; btn.textContent = 'Sending...';
    var data = new URLSearchParams(new FormData(form)).toString();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.classList.add('sent');
        form.innerHTML = '<p class="eyebrow">Received</p><h3 class="mega" style="font-size:56px">Thank you.</h3><p>Your audit lands in your inbox within 48 hours: a short video with the 3 to 5 things we would fix first.</p>';
      })
      .catch(function () { form.submit(); });
  });

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
