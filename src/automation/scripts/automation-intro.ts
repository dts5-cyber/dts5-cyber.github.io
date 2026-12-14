import { clamp, onFrame } from './scene';

export function initAutomationIntro(hero: HTMLElement, video: HTMLVideoElement, reduced: MediaQueryList) {
  const scene = hero.parentElement!;
  const tasks = document.getElementById('tasks')!;
  const copy = hero.querySelector<HTMLElement>('.hero-copy')!;
  const footer = hero.querySelector<HTMLElement>('.hero-foot')!;

  const update = () => {
    const bounds = scene.getBoundingClientRect();
    const frameHeight = hero.offsetHeight;
    const progress = reduced.matches ? 0 : clamp(
      (scene.offsetTop - bounds.top) / Math.max(1, bounds.height - frameHeight)
    );
    const fade = clamp(progress / .22);
    const hint = clamp(progress / .06);
    hero.style.setProperty('--fade', String(fade));
    hero.style.setProperty('--hint-fade', String(hint));
    hero.style.setProperty('--gray', String(clamp((progress - .12) / .35)));
    copy.inert = progress >= .15;
    footer.inert = hint === 1;
    if (tasks.getBoundingClientRect().top < innerHeight * .88) tasks.classList.add('entered');
  };
  onFrame(update);
  reduced.addEventListener('change', update);

  const hover = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let active: HTMLElement | null = null;
  const poster = new Image();

  function stop() {
    cancelAnimationFrame(frame);
    active?.classList.remove('show-color');
    active = null;
  }

  for (const card of tasks.querySelectorAll<HTMLElement>('.task-card')) {
    card.addEventListener('pointerenter', event => {
      stop();
      if (!hover.matches || event.pointerType === 'touch') return;
      active = card;
      if (!poster.src) poster.src = video.poster;
      const canvas = card.querySelector('canvas')!;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // Копируем область исходного цветного кадра прямо под этой карточкой.
      function draw() {
        if (active !== card) return;
        const box = canvas.getBoundingClientRect();
        const area = video.getBoundingClientRect();
        const hasFrame = video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
        const w = hasFrame ? video.videoWidth : poster.naturalWidth;
        const h = hasFrame ? video.videoHeight : poster.naturalHeight;
        if (w && h && box.bottom > area.top && box.top < area.bottom) {
          const scale = Math.max(area.width / w, area.height / h);
          const width = w * scale, height = h * scale;
          const x = area.left - box.left + (area.width - width) * parseFloat(getComputedStyle(video).objectPosition) / 100;
          const y = area.top - box.top + (area.height - height) / 2;
          if (canvas.width !== Math.round(box.width)) canvas.width = Math.round(box.width);
          if (canvas.height !== Math.round(box.height)) canvas.height = Math.round(box.height);
          ctx!.clearRect(0, 0, canvas.width, canvas.height);
          ctx!.drawImage(hasFrame ? video : poster, x, y, width, height);
          card.classList.add('show-color');
        } else {
          card.classList.remove('show-color');
        }
        frame = requestAnimationFrame(draw);
      }
      draw();
    });
    card.addEventListener('pointerleave', stop);
  }
  hover.addEventListener('change', stop);
}
