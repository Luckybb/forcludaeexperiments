/* BNC Productions, homepage behaviour (no dependencies besides optional Lenis) */
(function () {
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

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

  /* ---------- nav state ---------- */
  var nav = $('#nav'), lastY = 0;
  if (nav) addEventListener('scroll', function () {
    var y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 500);
    lastY = y;
  }, { passive: true });

  /* ---------- creations slider: arrows and drag ---------- */
  var tr = $('#worksTrack');
  if (tr) {
    var step = function () { var c = $('.case', tr); return c ? c.getBoundingClientRect().width + 22 : 400; };
    var pv = $('#prevW'), nx = $('#nextW');
    if (pv) pv.addEventListener('click', function () { tr.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (nx) nx.addEventListener('click', function () { tr.scrollBy({ left: step(), behavior: 'smooth' }); });
    var down = false, sx = 0, sl = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; tr.classList.add('drag'); }
      tr.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', function () { if (!down) return; down = false; tr.classList.remove('drag'); });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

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
