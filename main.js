(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav: scrolled state, mobile toggle, active link ---------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('.nav__links a').forEach(a =>
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );

  const links = [...nav.querySelectorAll('.nav__links a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  }

  /* ---------- count-up numbers ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const runCount = el => {
    const end = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduce) { el.innerHTML = end + suffix; return; }
    const t0 = performance.now(), dur = 1400;
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      const v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.innerHTML = v + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));

  /* ---------- lightbox ---------- */
  const shots = [...document.querySelectorAll('.shot')];
  const lb = document.querySelector('.lightbox');
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('.lightbox__cap');
  let idx = 0, lastFocus = null;

  const show = i => {
    idx = (i + shots.length) % shots.length;
    const img = shots[idx].querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
  };
  const open = i => {
    lastFocus = document.activeElement;
    show(i);
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lightbox__close').focus();
  };
  const close = () => {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  shots.forEach((s, i) => s.addEventListener('click', () => open(i)));
  lb.querySelector('.lightbox__close').addEventListener('click', close);
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lightbox__nav--next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  /* ---------- Mảnh Ghép puzzle illustration ---------- */
  const layouts = {
    a: [['1/1/5/3', '#a9d9c6'], ['1/3/3/5', '#f29bab'], ['3/3/5/4', '#f3ecd8'], ['3/4/5/5', '#b8c27e']],
    b: [['1/1/2/5', '#f7c6ce'], ['2/1/5/2', '#b8c27e'], ['2/2/4/5', '#f29bab'], ['4/2/5/5', '#f3ecd8']],
    c: [['1/1/3/3', '#f3ecd8'], ['1/3/2/5', '#a9d9c6'], ['2/3/3/5', '#f7c6ce'], ['3/1/5/4', '#f29bab'], ['3/4/5/5', '#b8c27e']]
  };
  const puzzle = document.querySelector('.puzzle--custom');
  if (puzzle) {
    const pieces = [...puzzle.children];
    const apply = key => {
      pieces.forEach((p, i) => {
        const l = layouts[key][i];
        p.style.display = l ? '' : 'none';
        if (l) { p.style.gridArea = l[0]; p.style.background = l[1]; }
      });
      document.querySelectorAll('.puzzle-switch button').forEach(b => b.classList.toggle('is-on', b.dataset.layout === key));
    };
    document.querySelectorAll('.puzzle-switch button').forEach(b => b.addEventListener('click', () => apply(b.dataset.layout)));
    apply('a');
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
