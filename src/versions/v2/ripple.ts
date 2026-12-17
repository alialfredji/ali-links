/**
 * Water on the drawings. Moving the pointer over a tile stirs its picture:
 * the displacement grows with how much you move and settles when you stop.
 * Mouse only, off with reduced motion, and the filter is removed at rest so
 * an idle page costs nothing.
 */
const MAX_SHIFT = 26; // px the picture bends at full strength
const BASE_X = 0.008;
const BASE_Y = 0.012;

export function initRipples() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  document
    .querySelectorAll<HTMLElement>('[data-v2-ripple]')
    .forEach((visual) => {
      const id = visual.dataset.v2Ripple;
      if (!id) return;
      const filter = document.getElementById(id);
      const wave = visual.querySelector<HTMLElement>('.v2-visual__wave');
      const noise = filter?.querySelector('feTurbulence');
      const shift = filter?.querySelector('feDisplacementMap');
      const host =
        visual.closest<HTMLElement>('[data-v2-ripple-host]') ?? visual;
      if (!wave || !noise || !shift) return;

      let push = 0; // what the pointer adds
      let level = 0; // what is shown, follows push smoothly
      let phase = Math.random() * 6;
      let frameId = 0;
      let lastFrame = 0;
      let lastX = 0;
      let lastY = 0;
      let lastMove = 0;

      const frame = (now: number) => {
        const step = Math.min(48, now - lastFrame) / 16.67;
        lastFrame = now;
        push *= Math.pow(0.95, step);
        level += (push - level) * (1 - Math.pow(0.88, step));
        phase += 0.014 * step * (0.5 + level);

        shift.setAttribute('scale', (level * MAX_SHIFT).toFixed(2));
        noise.setAttribute(
          'baseFrequency',
          `${(BASE_X + Math.sin(phase) * 0.001).toFixed(5)} ${(
            BASE_Y +
            Math.cos(phase * 0.8) * 0.0013
          ).toFixed(5)}`,
        );

        if (level < 0.005 && push < 0.005) {
          frameId = 0;
          level = 0;
          shift.setAttribute('scale', '0');
          wave.style.filter = '';
          wave.style.willChange = '';
          return;
        }
        frameId = requestAnimationFrame(frame);
      };

      host.addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerType !== 'mouse' || reduce.matches) return;
          const now = performance.now();
          const distance = Math.hypot(
            event.clientX - lastX,
            event.clientY - lastY,
          );
          const speed = distance / Math.max(8, now - lastMove);
          lastX = event.clientX;
          lastY = event.clientY;
          // the first move after a pause has no real speed to read
          const fresh = now - lastMove > 400;
          lastMove = now;
          if (fresh) return;

          push = Math.min(1, push + Math.min(0.2, speed * 0.1));
          if (!frameId) {
            wave.style.willChange = 'filter';
            wave.style.filter = `url(#${id})`;
            lastFrame = now;
            frameId = requestAnimationFrame(frame);
          }
        },
        { passive: true },
      );
    });
}
