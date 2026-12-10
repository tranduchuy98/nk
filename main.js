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
    const base = { x: 7, y: -12 }; // matches .board rotateX(7deg) rotateY(-12deg) in CSS
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      board.style.transform = `rotateY(${base.y + px * 16}deg) rotateX(${base.x - py * 12}deg)`;
    });
    stage.addEventListener('pointerleave', () => { board.style.transform = ''; });
  }

  // App + Zeis cards: cursor spotlight
  document.querySelectorAll('.app, .zeis-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Theme toggle (dark is default; choice persisted, applied early by the <head> script)
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const syncThemeUI = () => {
    const light = doc.dataset.theme === 'light';
    if (themeMeta) themeMeta.content = light ? '#F3F6FC' : '#05070E';
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
      b.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    });
  };
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const light = doc.dataset.theme !== 'light';
      if (light) doc.dataset.theme = 'light'; else delete doc.dataset.theme;
      try { localStorage.setItem('nk-theme', light ? 'light' : 'dark'); } catch {}
      syncThemeUI();
    });
  });
  syncThemeUI();

  // Apps: category filter tabs
  const tabs = document.querySelectorAll('.filter-tab[data-filter]');
  const appCards = document.querySelectorAll('.bento .app[data-cat]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const f = tab.dataset.filter;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      appCards.forEach((card) => {
        const show = f === 'all' || card.dataset.cat === f;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('in'); // keep reveal-animated cards visible after filtering
      });
    });
  });

  // Screenshot lightbox
  const lb = document.querySelector('.lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const lbImg = lb.querySelector('img');
    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lbImg.src = btn.dataset.zoom;
        lbImg.alt = btn.querySelector('img')?.alt || '';
        lb.showModal();
      });
    });
    lb.querySelector('.lightbox-close').addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); }); // click backdrop
  } else {
    // No <dialog> support: open the image directly
    document.querySelectorAll('[data-zoom]').forEach((btn) => btn.addEventListener('click', () => { location.href = btn.dataset.zoom; }));
  }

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
