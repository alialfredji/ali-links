/**
 * Index behaviour: the type filter (with a sliding bar and a soft fade-in of
 * the rows that stay) and, on desktop, a preview that glides after the
 * cursor. When the preview changes or moves fast, it ripples like water and
 * settles. Everything that moves is off under reduced motion.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function initIndex() {
  document.querySelectorAll<HTMLElement>('[data-v7-index]').forEach((root) => {
    initFilter(root);
    initPeek(root);
  });
}

/* ---------------- filter ---------------- */

function initFilter(root: HTMLElement) {
  const buttons = [
    ...root.querySelectorAll<HTMLButtonElement>('[data-v7-filter]'),
  ];
  if (!buttons.length) return;
  const bar = root.querySelector<HTMLElement>('[data-v7-bar]');
  const years = [...root.querySelectorAll<HTMLElement>('[data-v7-year]')];

  const moveBar = (btn: HTMLElement) => {
    if (!bar) return;
    bar.style.setProperty('--x', `${btn.offsetLeft}px`);
    bar.style.setProperty('--w', `${btn.offsetWidth}px`);
  };

  const apply = (value: string, animate: boolean) => {
    const shown: HTMLElement[] = [];
    for (const year of years) {
      let n = 0;
      year.querySelectorAll<HTMLElement>('.v7-row').forEach((row) => {
        const tags = (row.dataset.v7Tags ?? '').split('|');
        const on = value === 'all' || tags.includes(value);
        row.hidden = !on;
        if (on) {
          n++;
          shown.push(row);
        }
      });
      year.hidden = n === 0;
      const count = year.querySelector('[data-v7-count]');
      if (count) count.textContent = String(n);
    }
    for (const b of buttons)
      b.setAttribute('aria-pressed', String(b.dataset.v7Filter === value));
    const active = buttons.find((b) => b.dataset.v7Filter === value);
    if (active) moveBar(active);

    if (!animate || reduce.matches) return;
    // the first screenful of rows fades up, a few ms apart
    shown
      .filter((row) => row.getBoundingClientRect().top < innerHeight + 40)
      .slice(0, 16)
      .forEach((row, i) =>
        row.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 380,
            delay: i * 18,
            easing: 'cubic-bezier(.2,1,.2,1)',
            fill: 'backwards',
          },
        ),
      );
  };

  const fromUrl = () => {
    const v = new URLSearchParams(location.search).get('type');
    return v && buttons.some((b) => b.dataset.v7Filter === v) ? v : 'all';
  };

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      const value = btn.dataset.v7Filter ?? 'all';
      apply(value, true);
      const url = new URL(location.href);
      if (value === 'all') url.searchParams.delete('type');
      else url.searchParams.set('type', value);
      history.replaceState(null, '', url);
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }),
  );

  apply(fromUrl(), false);
  // the bar starts without a slide
  if (bar) {
    bar.style.transition = 'none';
    requestAnimationFrame(() => (bar.style.transition = ''));
  }
  // fonts can change widths after first paint
  document.fonts?.ready.then(() => {
    const active = buttons.find(
      (b) => b.getAttribute('aria-pressed') === 'true',
    );
    if (active) moveBar(active);
  });
}

/* ---------------- preview ---------------- */

const GAP = 28; // px between the cursor and the card
const EDGE = 24; // px kept free at the viewport edge
const KICK = 34; // ripple strength when the preview changes
const MAX_W = 320; // px, widest the card gets in the year column

function initPeek(root: HTMLElement) {
  const peek = root.querySelector<HTMLElement>('[data-v7-peek]');
  if (!peek) return;
  const desktop = matchMedia(
    '(min-width: 960px) and (hover: hover) and (pointer: fine)',
  );
  const body = peek.querySelector<HTMLElement>('[data-v7-peek-body]')!;
  const img = peek.querySelector<HTMLImageElement>('.v7-peek__img')!;
  const caseBox = peek.querySelector<HTMLElement>('.v7-peek__case')!;
  const caseName = caseBox.querySelector('span')!;
  const text = peek.querySelector<HTMLElement>('.v7-peek__text')!;
  const filter = document.getElementById('v7-water');
  const noise = filter?.querySelector('feTurbulence');
  const shift = filter?.querySelector('feDisplacementMap');

  let current: HTMLElement | null = null;
  let on = false;
  let mx = 0;
  let my = 0;
  let x = 0;
  let y = 0;
  let wave = 0;
  let phase = 0;
  let frameId = 0;
  let last = 0;
  let preloaded = false;

  const preload = () => {
    if (preloaded) return;
    preloaded = true;
    root
      .querySelectorAll<HTMLElement>('[data-peek-src]')
      .forEach((row) => (new Image().src = row.dataset.peekSrc!));
  };

  // The card sits in the empty year column, under the sticky year, and
  // slides up and down with the cursor. Without a year column it follows
  // the cursor instead.
  let head: HTMLElement | null = null;
  const target = () => {
    const h = peek.offsetHeight;
    const bottom = innerHeight - h - EDGE - 72; // clear of the prototype bar
    if (head) {
      const r = head.getBoundingClientRect();
      const ty = Math.min(Math.max(r.bottom + EDGE, my - h / 2), bottom);
      return [r.left, ty] as const;
    }
    const w = peek.offsetWidth;
    let tx = mx + GAP;
    if (tx + w > innerWidth - EDGE) tx = mx - GAP - w;
    return [tx, Math.min(Math.max(EDGE, my - h / 2), bottom)] as const;
  };

  const frame = (now: number) => {
    const step = Math.min(48, now - last) / 16.67;
    last = now;
    const [tx, ty] = target();
    const k = 1 - Math.pow(0.82, step);
    const dx = (tx - x) * k;
    const dy = (ty - y) * k;
    x += dx;
    y += dy;
    peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

    // speed stirs the water a little, a change stirs it a lot
    const speed = Math.hypot(dx, dy) / step;
    wave = Math.max(wave * Math.pow(0.9, step), Math.min(18, speed * 0.6));
    phase += 0.03 * step;
    if (shift && noise) {
      shift.setAttribute('scale', wave.toFixed(2));
      noise.setAttribute(
        'baseFrequency',
        `${(0.006 + Math.sin(phase) * 0.0012).toFixed(5)} ${(0.014 + Math.cos(phase * 0.7) * 0.002).toFixed(5)}`,
      );
      body.style.filter = wave > 0.2 ? 'url(#v7-water)' : '';
    }

    const settled = Math.abs(tx - x) < 0.3 && Math.abs(ty - y) < 0.3;
    if (!on && wave < 0.2) {
      frameId = 0;
      return;
    }
    if (on && settled && wave < 0.2) {
      frameId = 0;
      return;
    }
    frameId = requestAnimationFrame(frame);
  };

  const run = () => {
    if (frameId) return;
    last = performance.now();
    frameId = requestAnimationFrame(frame);
  };

  const show = (row: HTMLElement) => {
    const kind = row.dataset.peek;
    if (!kind) return hide();
    if (row === current && on) return;
    current = row;
    head =
      row
        .closest('[data-v7-year]')
        ?.querySelector<HTMLElement>('.v7-year__head') ?? null;
    peek.style.width = head
      ? `${Math.min(MAX_W, head.getBoundingClientRect().width)}px`
      : '';
    peek.dataset.kind = kind;
    if (kind === 'image') {
      img.src = row.dataset.peekSrc ?? '';
    } else if (kind === 'case') {
      caseName.textContent = row.dataset.peekName ?? '';
      caseBox.style.setProperty(
        '--tone',
        `var(--case-${row.dataset.peekTone ?? 'sand'})`,
      );
    } else {
      text.textContent = row.dataset.peekText ?? '';
    }
    if (!on) {
      // appear where the cursor is, then follow
      const [tx, ty] = target();
      x = tx;
      y = ty;
      peek.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      on = true;
      peek.classList.add('is-on');
    }
    wave = KICK;
    run();
  };

  const hide = () => {
    current = null;
    if (!on) return;
    on = false;
    peek.classList.remove('is-on');
  };

  root.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse' || !desktop.matches || reduce.matches)
      return;
    preload();
    mx = event.clientX;
    my = event.clientY;
    const row = (event.target as Element).closest<HTMLElement>('.v7-row');
    if (row && row.querySelector('a')) show(row);
    else hide();
  });
  root.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      mx = event.clientX;
      my = event.clientY;
      if (on) run();
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', hide);
  addEventListener('scroll', () => on && run(), { passive: true });
  reduce.addEventListener('change', hide);
}
