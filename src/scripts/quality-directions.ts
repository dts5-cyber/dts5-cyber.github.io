import { clamp, lerp as mix } from '../automation/scripts/scene';

// Из разделителя под формой свет переходит в пять фотографий.
export function initDirectionEntrance() {
  const section = document.querySelector<HTMLElement>('#xsell.withBeams'),
    grid = section?.querySelector<HTMLElement>('[data-beams]');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  if (!grid || !section || reduce.matches || location.hash === '#xsell' || section.contains(document.activeElement))
    return;
  const head = section.querySelector<HTMLElement>('.top'),
    footer = section.querySelector<HTMLElement>('.more'),
    cards = Array.from(grid.querySelectorAll<HTMLElement>('.direction'));
  if (!head || !footer || !cards.length) return;
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'xsBeams';
  canvas.setAttribute('aria-hidden', 'true');
  const events = new AbortController(),
    { signal } = events;
  const ease = (x: number) => x * x * (3 - 2 * x),
    ramp = (a: number, b: number, x: number) => ease(clamp((x - a) / (b - a)));
  let scene: ReturnType<typeof measure> | null = null,
    peak = 0,
    position = 0;
  // Все координаты отсчитываются от разделителя, в том числе после изменения высоты формы.
  const measure = (top: number) => {
    const w = document.documentElement.clientWidth,
      h = innerHeight,
      px = Math.min(2, devicePixelRatio || 1),
      mobile = w <= 767;
    const rects = cards.map((card) => {
      const b = card.getBoundingClientRect();
      return { x: b.left, y: b.top - top, w: b.width, h: b.height, cx: b.left + b.width / 2 };
    });
    const last = rects[rects.length - 1],
      two = !mobile && last.y > rects[0].y + 10;
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const from = -h * 0.86,
      end = mobile ? last.y + last.h - h * 0.74 : -margin;
    canvas.width = Math.round(w * px);
    canvas.height = Math.round(h * px);
    ctx.setTransform(px, 0, 0, px, 0, 0);
    return { w, h, from, end, rects, mobile, two };
  };
  const glow = (x: number, y: number, rx: number, ry: number, a: number, col = '#ffae60') => {
    if (a <= 0 || rx <= 0 || ry <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, '#fff2d5');
    g.addColorStop(0.15, col + 'b0');
    g.addColorStop(0.5, col + '33');
    g.addColorStop(1, col + '00');
    ctx.fillStyle = g;
    ctx.globalAlpha = clamp(a);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  const ray = (x: number, y: number, X: number, Y: number, strength: number, stops: [number, string][], width = 1) => {
    if (strength <= 0.001 || Math.hypot(X - x, Y - y) < 0.25) return;
    const color = ctx.createLinearGradient(x, y, X, Y);
    stops.forEach(([p, c]) => color.addColorStop(p, c));
    ctx.globalAlpha = clamp(strength);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  };
  const silk: [number, string][] = [
    [0, '#ff9c4900'],
    [0.38, '#ffb25963'],
    [0.83, '#ffb972'],
    [1, '#fff5da'],
  ];
  const glass: [number, string][] = [
    [0, '#ff9b4800'],
    [0.14, '#ffb46b'],
    [0.46, '#fff7ed'],
    [0.87, '#ffc88b'],
    [1, '#ff9e4f00'],
  ];
  const expose = (card: HTMLElement, b: ReturnType<typeof measure>['rects'][number], q: number, mobile: boolean) => {
    // На телефоне фотографии открываются по высоте, на широком экране — по ширине.
    const length = mobile ? b.w : b.h,
      across = mobile ? b.h : b.w;
    const rise = ramp(0.07, 0.52, q),
      open = ramp(0.41, 0.89, q),
      fade = ramp(0.04, 0.16, q) * (1 - ramp(0.57, 0.97, q));
    const slice = mix(1, across * 0.065, ramp(0.22, 0.52, q));
    const half = mix(slice / 2, across / 2, open),
      border = across / 2 - half;
    let a = (1 - rise) * length,
      z = 0;
    if (mobile) {
      a /= 2;
      z = a;
    }
    card.style.clipPath =
      q >= 0.89
        ? 'none'
        : mobile
          ? 'inset(' + border + 'px ' + z + 'px ' + border + 'px ' + a + 'px round 12px)'
          : 'inset(0 ' + border + 'px ' + a + 'px ' + border + 'px round 12px)';
    const labels = ramp(0.8, 0.988, q);
    card.style.setProperty('--details', String(labels));
    card.style.setProperty('--shift', 10 * (1 - labels) + 'px');
    card.style.setProperty('--shade', String(0.32 + 0.68 * open));
    card.style.setProperty('--zoom', String(1 + 0.115 * (1 - open)));
    card.classList.toggle('xsShown', q >= 0.98);
    if (fade < 0.001) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 8, b.y - 12, b.w + 16, b.h + 24);
    ctx.clip();
    if (mobile) {
      ctx.translate(b.x, b.y + b.h / 2);
      ctx.transform(0, 1, 1, 0, 0, 0);
    } else ctx.translate(b.cx, b.y);
    const top = mobile ? a : 0,
      bottom = mobile ? length - z : length - a;
    const beam = fade * (1 - ramp(0.3, 0.58, q));
    ray(0, top, 0, bottom, beam, glass, 1.65);
    glow(0, (top + bottom) / 2, 30, (bottom - top) * 0.85, beam * 0.54);
    const shine = fade * ramp(0.25, 0.46, q);
    for (const side of [-1, 1]) {
      const x = side * half;
      ray(x, top, x, bottom, 0.84 * shine, glass, 1.2);
      ray(x, top, x, bottom, 0.16 * shine, glass, 5);
      glow(x, mix(top, bottom, 0.28 + 0.37 * open), 18, (bottom - top) * 0.69, shine * 0.32);
    }
    if (!mobile) {
      glow(0, bottom, 56, 5, beam * 0.93);
      glow(0, bottom, 14, 14, beam * 0.76);
    } else {
      glow(0, top, 14, 10, beam * 0.7);
      glow(0, bottom, 14, 10, beam * 0.7);
    }
    ctx.restore();
  };
  const paint = (p: number, top: number) => {
    if (!scene) return;
    const { w, h, rects, from, end, mobile, two } = scene;
    const scroll = mix(from, end, p);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0, top);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const progress = mobile ? (scroll - from) / h : p;
    const surge = ramp(0, 0.31, progress),
      heat = ramp(0, 0.045, progress) * (1 - ramp(0.22, 0.47, progress));
    glow(w / 2, 0, w * 0.38, 64, heat * 0.38);
    for (const side of [-1, 1]) {
      const x = (w / 2) * (1 + side * surge),
        back = mix(w / 2, x, ramp(0.15, 0.47, progress));
      ray(back, 0, x, 0, heat, silk, 1.55);
      glow(x, 0, 98, 5, heat * 0.84);
      glow(x, 0, 25, 19, heat * 0.57);
    }
    const title = ramp(mobile ? 0.26 : 0.39, mobile ? 0.46 : 0.66, progress);
    head.style.opacity = String(title);
    head.style.translate = '0 ' + (1 - title) * 9 + 'px';
    let lastProgress = 0;
    rects.forEach((b, i) => {
      const distance = Math.abs(b.cx - w * 0.5) / (w * 0.5);
      const offset = 0.038 + distance * 0.165;
      let q;
      if (mobile) {
        const finishAt = Math.min(end - 26, b.y - 0.41 * h);
        const startAt = Math.min(finishAt - 0.29 * h, b.y - 0.84 * h);
        q = (scroll - startAt) / (finishAt - startAt);
      } else {
        const second = two && i >= 2;
        const begin = 0.18 + offset + (second ? 0.13 : 0);
        q = (p - begin) / ((two ? 0.965 : 0.935) + distance * 0.06 - begin);
        if (!second) {
          const fall = ramp(offset, begin + 0.065, p),
            tail = ramp(begin - 0.06, begin + 0.25, p);
          const strength = ramp(offset - 0.018, offset + 0.04, p) * (1 - ramp(begin + 0.015, begin + 0.21, p));
          const y1 = b.y * tail,
            y2 = b.y * fall;
          ray(b.cx, y1, b.cx, y2, 0.85 * strength, silk, 1.15);
          glow(b.cx, 0, 45, 5, strength * (1 - tail));
          glow(b.cx, y2, 11, 13, strength * 0.67);
          glow(b.cx, b.y, 60, 8, strength * fall * 0.78);
        }
      }
      lastProgress = q;
      expose(cards[i], b, clamp(q), mobile);
    });
    ctx.restore();
    const more = ramp(0.78, 1, lastProgress);
    footer.style.opacity = String(more);
    footer.style.translate = '0 ' + (1 - more) * 10 + 'px';
  };

  const finish = () => {
    if (signal.aborted) return;
    events.abort();
    observer.disconnect();
    section.classList.remove('xsOpening');
    canvas.remove();
    for (const card of cards) {
      card.classList.remove('xsShown');
      for (const key of ['clip-path', '--details', '--shift', '--shade', '--zoom']) card.style.removeProperty(key);
    }
    for (const el of [head, footer]) {
      el.style.removeProperty('opacity');
      el.style.removeProperty('translate');
    }
  };
  const update = () => {
    if (signal.aborted) return;
    if (location.hash === '#xsell' || (position > 0 && peak - scrollY > 5)) return finish();
    const top = section.getBoundingClientRect().top;
    if (!position && top >= innerHeight * 0.86) return;
    if (top + section.offsetHeight <= 0) return finish();
    if (!scene) {
      if (!canvas.isConnected) document.body.append(canvas);
      scene = measure(top);
    }
    const p = (-top - scene.from) / (scene.end - scene.from);
    if (p >= 0.999) return finish();
    peak = Math.max(peak, scrollY);
    position = Math.max(position, p);
    paint(position, top);
  };
  const refresh = () => {
    scene = null;
    peak = scrollY;
    update();
  };
  // Скрываем карточки до первого кадра, пока разделитель входит в экран.
  section.classList.add('xsOpening');
  const observer = new ResizeObserver(refresh);
  observer.observe(grid);
  observer.observe(section);
  window.addEventListener('scroll', update, { passive: true, signal });
  window.addEventListener('resize', refresh, { signal });
  window.addEventListener('hashchange', update, { signal });
  section.addEventListener('focusin', finish, { signal });
  reduce.addEventListener('change', finish, { signal });
  update();
}
