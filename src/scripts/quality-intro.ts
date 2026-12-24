import { initIntroScroll } from '../automation/scripts/automation-intro';
import { onFrame } from '../automation/scripts/scene';

export function initQualityIntro() {
  const hero = document.querySelector<HTMLElement>('.qc .auto-hero')!;
  const video = hero.querySelector('video')!;
  const tasks = document.getElementById('quality-tasks')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference) and (min-height: 541px)');
  initIntroScroll(hero, tasks, matchMedia('(prefers-reduced-motion: reduce), (max-height: 540px)'));

  let visible = false;
  function syncPlayback() {
    if (visible && !reduced.matches && !document.hidden) video.play().catch(() => {});
    else video.pause();
  }
  const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }, { rootMargin: `-${headerHeight + 1}px 0px 0px` }).observe(hero);
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', () => { video.load(); syncPlayback(); });

  // Как в «Полиграфии», цветной слой показывает тот же кадр в границах карточки.
  const layer = hero.querySelector<HTMLElement>('.qc-color')!;
  const canvas = layer.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let active: HTMLElement | null = null;
  let frame = 0;
  let hideTimer = 0;

  function alignClip() {
    if (!active) return;
    const card = active.getBoundingClientRect();
    const area = layer.getBoundingClientRect();
    const edges = [card.top - area.top, area.right - card.right, area.bottom - card.bottom, card.left - area.left];
    layer.style.clipPath = `inset(${edges.map(n => Math.round(n) + 'px').join(' ')} round 20px)`;
  }
  onFrame(alignClip);
  tasks.addEventListener('animationend', alignClip);

  const hasVideoFrames = 'requestVideoFrameCallback' in video;
  function draw() {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      ctx!.drawImage(video, 0, 0);
      if (active) layer.classList.add('is-active');
    }
    frame = hasVideoFrames ? video.requestVideoFrameCallback(draw) : requestAnimationFrame(draw);
  }
  function stop() {
    active = null;
    layer.classList.remove('is-active');
    // Не замораживаем кадр во время плавного исчезновения цветного слоя.
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (hasVideoFrames) video.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
      frame = 0;
    }, 450);
  }
  for (const card of tasks.querySelectorAll<HTMLElement>('.task-card')) {
    card.addEventListener('pointerenter', event => {
      if (!hover.matches || event.pointerType === 'touch') return;
      clearTimeout(hideTimer);
      active = card;
      alignClip();
      if (!frame) draw();
      else layer.classList.add('is-active');
    });
    card.addEventListener('pointerleave', stop);
    card.addEventListener('pointercancel', stop);
  }
  hover.addEventListener('change', stop);
}
