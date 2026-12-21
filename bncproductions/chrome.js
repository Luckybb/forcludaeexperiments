/* Header, mobile menu and footer behaviour shared by service, blog and utility pages */
(() => {
  const $ = s => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hdr = $('#hdr');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    hdr?.classList.toggle('scrolled', y > 30);
    hdr?.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#hburger');
  if (burger) {
    burger.onclick = () => burger.setAttribute('aria-expanded', document.body.classList.toggle('menu-open'));
    document.querySelectorAll('#hmenu a').forEach(a => a.addEventListener('click', () => {
      document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false);
    }));
  }

  const fw = $('#ftrWord');
  if (fw && fw.firstChild && fw.firstChild.nodeType === 3) {
    const letters = [...fw.firstChild.textContent].map(c => { const s = document.createElement('span'); s.className = 'fl'; s.textContent = c; return s; });
    fw.firstChild.remove();
    fw.prepend(...letters);
    if (!reduce && matchMedia('(hover: hover)').matches) {
      fw.addEventListener('pointermove', e => letters.forEach(l => {
        const r = l.getBoundingClientRect();
        const d = (e.clientX - (r.left + r.width / 2)) / r.width;
        const k = Math.max(0, 1 - Math.abs(d) / 1.6);
        l.style.transform = `translateY(${-k * 18}%) skewX(${-d * k * 8}deg)`;
        l.style.color = k > 0.6 ? 'var(--bone)' : '';
      }));
      fw.addEventListener('pointerleave', () => letters.forEach(l => { l.style.transform = ''; l.style.color = ''; }));
    }
  }
  const top = $('#toTop');
  if (top) top.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
