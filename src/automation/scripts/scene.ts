// Общие помощники для scroll-сцен. Математика перенесена 1:1 из renderVals() макета.

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const r = (n: number) => Math.round(n * 1000) / 1000;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Прогресс закреплённой секции под шапкой 84px: p = (84 - top) / (height - innerHeight + 84). */
export function pinProgress(el: Element | null, offset = 84): number {
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const h = window.innerHeight || 900;
  return clamp((offset - rect.top) / (rect.height - h + offset));
}

/** Пишет style только при изменении — сцена обновляется каждый кадр. */
export function setStyle(el: Element | null | undefined, css: string) {
  if (!el) return;
  const e = el as HTMLElement & { __css?: string };
  if (e.__css === css) return;
  e.__css = css;
  e.setAttribute('style', css);
}

/** Карта элементов по data-s="ключ" внутри корня. */
export function bindMap(root: ParentNode, attr = 'data-s'): Map<string, HTMLElement[]> {
  const map = new Map<string, HTMLElement[]>();
  root.querySelectorAll<HTMLElement>(`[${attr}]`).forEach((el) => {
    const k = el.getAttribute(attr)!;
    const list = map.get(k);
    if (list) list.push(el);
    else map.set(k, [el]);
  });
  return map;
}

/** Применяет набор стилей {ключ: css} к элементам из bindMap. */
export function applyStyles(map: Map<string, HTMLElement[]>, vals: Record<string, string>) {
  for (const k in vals) {
    const els = map.get(k);
    if (els) for (const el of els) setStyle(el, vals[k]);
  }
}

/** Слушатель scroll/resize, схлопнутый в один requestAnimationFrame. */
export function onFrame(cb: () => void): () => void {
  let raf = 0;
  const tick = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      cb();
    });
  };
  window.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);
  tick();
  return tick;
}

/** Перемотка видео к нужному времени без дёрганья (порог 0,01 с, как в макете). */
export function scrubVideo(v: HTMLVideoElement | null, t: number) {
  if (!v || !v.duration) return;
  if (Math.abs(v.currentTime - t) > 0.01) v.currentTime = t;
}
