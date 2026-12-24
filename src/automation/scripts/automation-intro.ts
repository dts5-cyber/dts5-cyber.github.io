import { clamp, onFrame } from './scene';

// Как на «Снабжении», первый жест доводит закреплённую сцену до блока задач.
function initHeroScroll(tasks: HTMLElement, reduced: MediaQueryList) {
  let frame = 0;
  let touchY: number | null = null;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function advance(event: Event) {
    if (!event.cancelable || event.defaultPrevented || reduced.matches) return;
    if (frame) {
      event.preventDefault();
      return;
    }
    const start = window.scrollY;
    if (start >= 40) return;
    const distance = tasks.getBoundingClientRect().top;
    if (distance < 40) return;

    event.preventDefault();
    const duration = Math.max(650, Math.min(1150, distance));
    const started = performance.now();
    function step(now: number) {
      const progress = clamp((now - started) / duration);
      const eased = (1 - Math.cos(Math.PI * progress)) / 2;
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      frame = progress < 1 ? requestAnimationFrame(step) : 0;
    }
    frame = requestAnimationFrame(step);
  }

  window.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (event.deltaY > 0 || frame) advance(event);
  }, { passive: false });
  window.addEventListener('touchstart', event => {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });
  window.addEventListener('touchmove', event => {
    if (event.touches.length !== 1 || touchY === null) return;
    if (frame || touchY - event.touches[0].clientY > 8) advance(event);
  }, { passive: false });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') return stop();
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
    if ([' ', 'PageDown', 'ArrowDown'].includes(event.key)) advance(event);
    else if (frame && ['PageUp', 'ArrowUp', 'Home', 'End'].includes(event.key)) event.preventDefault();
  });
  window.addEventListener('mousedown', stop);
  reduced.addEventListener('change', stop);
}

export function initIntroScroll(hero: HTMLElement, tasks: HTMLElement, reduced: MediaQueryList) {
  const scene = hero.parentElement!;
  const copy = hero.querySelector<HTMLElement>('.hero-copy')!;
  initHeroScroll(tasks, reduced);

  const update = () => {
    const bounds = scene.getBoundingClientRect();
    const frameHeight = hero.offsetHeight;
    const progress = reduced.matches ? 0 : clamp(
      (scene.offsetTop - bounds.top) / Math.max(1, bounds.height - frameHeight)
    );
    const fade = clamp(progress / .22);
    hero.style.setProperty('--fade', String(fade));
    hero.style.setProperty('--gray', String(clamp((progress - .12) / .35)));
    copy.inert = progress >= .15;
    if (tasks.getBoundingClientRect().top < innerHeight * .88) tasks.classList.add('entered');
  };
  onFrame(update);
  reduced.addEventListener('change', update);
}

export function initAutomationIntro(hero: HTMLElement, video: HTMLVideoElement, reduced: MediaQueryList) {
  const tasks = document.getElementById('tasks')!;
  initIntroScroll(hero, tasks, reduced);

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
