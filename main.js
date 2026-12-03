/* NK Studio — small progressive enhancements. Everything degrades gracefully without JS. */
(() => {
  const doc = document.documentElement;
  doc.classList.remove('no-js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sticky header: glass background once the page scrolls
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.progress');
  const onScroll = () => {
    const y = scrollY;
    header && header.classList.toggle('scrolled', y > 8);
    if (progress) {
      const max = doc.scrollHeight - innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // Hero board: tilt follows the pointer (desktop only)
  const stage = document.querySelector('.stage');
  const board = document.querySelector('.board');
  if (stage && board && !reduce && matchMedia('(hover: hover) and (min-width: 901px)').matches) {
    const base = { x: 8, y: -14 };
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      board.style.transform = `rotateY(${base.y + px * 16}deg) rotateX(${base.x - py * 12}deg)`;
    });
    stage.addEventListener('pointerleave', () => { board.style.transform = ''; });
  }

  // App cards: cursor spotlight
  document.querySelectorAll('.app').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Copy email
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.dataset.copied = 'true';
        setTimeout(() => { btn.dataset.copied = 'false'; }, 1800);
      } catch { location.href = 'mailto:' + btn.dataset.copy; }
    });
  });

  // Legal: table-of-contents scroll spy
  const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        tocLinks.forEach((a) => a.classList.remove('active'));
        const link = map.get(e.target.id);
        if (link) link.classList.add('active');
      });
    }, { rootMargin: '-15% 0px -75% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  // Legal: print / save as PDF
  document.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => print()));

  // Footer year
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
