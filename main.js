(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav: scrolled state + mobile toggle ---------- */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Calendar grids (Desember 2026, mulai Minggu, sesuai app) ---------- */
  const DOW = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const TUGAS = '#E37360', ACARA = '#1F9A5E', PENGINGAT = '#2F6BDB';
  const dots = { 3: ACARA, 8: TUGAS, 11: ACARA, 15: PENGINGAT, 18: ACARA, 22: TUGAS, 24: ACARA, 29: PENGINGAT };
  const firstDow = new Date(2026, 11, 1).getDay(); // 2 = Selasa
  $$('[data-cal]').forEach(grid => {
    let html = DOW.map(d => `<span class="dow">${d}</span>`).join('');
    for (let i = 0; i < firstDow; i++) html += '<span></span>';
    for (let d = 1; d <= 31; d++) {
      const dot = dots[d] ? `<i style="--f:${dots[d]}"></i>` : '';
      html += `<span class="day${d === 3 ? ' sel' : ''}">${d}${dot}</span>`;
    }
    grid.innerHTML = html;
  });

  /* ---------- Ticking clock on the camera mockup (mulai 07:52:31) ---------- */
  let secs = 7 * 3600 + 52 * 60 + 31;
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const h = Math.floor(secs / 3600) % 24, m = Math.floor(secs / 60) % 60, s = secs % 60;
    $$('[data-clock-s]').forEach(el => (el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`));
    secs++;
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- How it works: build the three phone screens ---------- */
  const scr = $$('.how-scr');
  const home = $('.phone-main .scr-home');
  const cam = $('.card-absen .cam-ui');
  const cal = $('.phone-right .scr-cal');
  if (scr.length === 3 && home && cam && cal) {
    scr[0].appendChild(home.cloneNode(true));
    scr[1].innerHTML = `
      <div class="sb"><span>09:41</span><span class="sb-r"><i></i><i></i><i class="bat"></i></span></div>
      <div class="cam-head"><span><svg><use href="#i-left"/></svg></span>AMBIL FOTO &amp; VERIFIKASI</div>`;
    scr[1].appendChild(cam.cloneNode(true));
    scr[2].appendChild(cal.cloneNode(true));
  }

  const steps = $$('.step');
  const DUR = 5000;
  let current = 0, timer = null;
  const show = i => {
    current = i;
    steps.forEach((s, k) => {
      s.classList.remove('is-on');
      if (k === i) { void s.offsetWidth; s.classList.add('is-on'); }
    });
    scr.forEach((s, k) => s.classList.toggle('is-on', k === i));
  };
  const schedule = () => {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => show((current + 1) % steps.length), DUR);
  };
  steps.forEach((s, i) => {
    s.style.setProperty('--dur', `${DUR}ms`);
    const pick = () => { show(i); schedule(); };
    s.addEventListener('click', pick);
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  /* ---------- Odometer counters ---------- */
  const buildOdo = el => {
    const target = String(el.dataset.odo);
    el.innerHTML = '';
    el.setAttribute('aria-label', target);
    [...target].forEach(ch => {
      const col = document.createElement('span');
      col.className = 'd';
      col.setAttribute('aria-hidden', 'true');
      const n = +ch;
      const seq = [...'0123456789', ...Array.from({ length: n + 1 }, (_, k) => String(k))];
      col.innerHTML = seq.map(c => `<span>${c}</span>`).join('');
      col.dataset.stop = String(seq.length - 1);
      col.dataset.len = String(seq.length);
      el.appendChild(col);
    });
  };
  const runOdo = el => $$('.d', el).forEach(col => {
    col.style.transform = `translateY(-${(+col.dataset.stop / +col.dataset.len) * 100}%)`;
  });
  $$('.odo').forEach(buildOdo);

  /* ---------- Reveal + triggers on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      $$('.odo', e.target).forEach(o => setTimeout(() => runOdo(o), 250));
      if (e.target.classList.contains('how-phone') && !timer) { show(0); schedule(); }
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Salin SHA-256 APK ---------- */
  $$('[data-copy]').forEach(btn => {
    const src = $('[data-copy-src]', btn.parentElement);
    const label = $('span', btn);
    btn.addEventListener('click', async () => {
      const text = src.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const r = document.createRange(); r.selectNodeContents(src);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        document.execCommand('copy');
      }
      btn.classList.add('is-done'); label.textContent = 'Tersalin';
      setTimeout(() => { btn.classList.remove('is-done'); label.textContent = 'Salin'; }, 1800);
    });
  });

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
})();
