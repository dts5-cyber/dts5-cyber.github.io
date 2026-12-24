import { makeRenderer } from './ckp-renderer';

export function initParts() {
  const motion = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');

  document.querySelectorAll<HTMLElement>('#ckp [data-part]').forEach(part => {
    const card = part.closest('li')!;
    const canvas = part.querySelector('canvas')!;
    const fan = part.dataset.part === 'fan';
    let draw: ReturnType<typeof makeRenderer>;
    let angle = 0, speed = 0, last = 0, frame = 0;
    let active = false;

    // Вентилятор останавливается по инерции. Подшипник возвращается в исходное положение.
    function tick(now: number) {
      const dt = Math.min(.05, Math.max(0, (now-last)/1000));
      last = now;
      const target = active ? (fan ? -1.35 : .85) : 0;
      const turn = Math.PI*2;
      const rest = Math.round(angle/turn)*turn;
      if (active || fan) {
        speed += (target-speed) * (1-Math.exp(-7*dt));
      } else {
        speed += (64*(rest-angle)-16*speed)*dt;
      }
      angle += speed*dt;
      draw!(angle);
      canvas.hidden = false;
      const distance = Math.abs(rest-angle);
      if (!fan) canvas.classList.toggle('at-rest', !active && distance < .008);
      const settling = !fan && distance > .001;
      frame = active || settling || Math.abs(speed) > .003 ? requestAnimationFrame(tick) : 0;
      if (!fan && !frame) reset();
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = speed = angle = 0;
      active = false;
      canvas.hidden = true;
    }

    card.addEventListener('pointerenter', event => {
      if (!motion.matches || event.pointerType === 'touch') return;
      draw ??= makeRenderer(canvas, fan);
      if (!draw) return;
      active = true;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    card.addEventListener('pointerleave', () => { active = false; });
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      reset();
      draw = undefined;
    });
    motion.addEventListener('change', reset);
    document.addEventListener('visibilitychange', reset);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) reset();
    }).observe(card);
  });
}
