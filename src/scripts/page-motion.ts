// Анимации появления для страниц направлений. Включаются при html.motion (inline-скрипт в Page.astro).
// Конфигурация — по имени страницы из #page-data. Сцены со скроллом, которые уже анимирует
// логика страницы (hero, «О предприятии», кросс-продажи), сюда не включаем.
type Cfg = {
  split?: string;                    // заголовки — по словам
  single?: string[];                 // одиночные элементы (stagger внутри селектора)
  groups?: { sel: string; kind?: 'card'; step?: number }[]; // контейнер → дети по очереди
  reveal?: string;                   // карточки с раскрытием из рамки
};

const CONFIG: Record<string, Cfg> = {
  Supply: {
    split: '#imp .rtH2, #company .coH, #contact h2',
    single: [
      '#services .aida',
      '#imp .vHead > .aida, #imp .vHead > .lead, #imp .vHead > .btnF',
      '#company .coMark, #company .coP',
      '#contact .aida, #contact h2 + p, #contact h2 + p + div, #contact .form-demo',
      '#contact .fld, #contact .cbx, #contact form .ctaA',
      '#xsell .mCol > *',
    ],
    groups: [
      { sel: '#services .exRow', kind: 'card', step: 90 },
      { sel: '#imp .vList', step: 140 },
    ],
    reveal: '#company .coCard',
  },
};

const root = document.documentElement;
(window as any).__pageMotion = true;

const name = (() => { try { return JSON.parse(document.getElementById('page-data')!.textContent || '{}').name; } catch { return ''; } })();
const cfg = CONFIG[name];

if (cfg && root.classList.contains('motion')) {
  const split = (el: HTMLElement) => {
    if (el.classList.contains('pm-split') || el.querySelector('[data-bind]') || el.hasAttribute('data-bind')) return;
    let i = 0;
    const mk = () => { const w = document.createElement('span'); w.className = 'pm-w'; w.style.setProperty('--i', String(i++)); return w; };
    [...el.childNodes].forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        (node.textContent || '').split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = mk(); w.textContent = part; frag.append(w);
        });
        node.replaceWith(frag);
      } else if (node instanceof HTMLElement && node.tagName !== 'BR') {
        const w = mk(); node.replaceWith(w); w.append(node);
      }
    });
    el.classList.add('pm-split');
  };

  const observed: Element[] = [];
  if (cfg.split) document.querySelectorAll<HTMLElement>(cfg.split).forEach(h => { split(h); if (h.classList.contains('pm-split')) observed.push(h); });
  (cfg.single || []).forEach(sel => {
    document.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
      if (el.hasAttribute('data-bind')) return; // class/style такого узла переписывает runtime
      el.dataset.pm = ''; el.style.setProperty('--i', String(i)); observed.push(el);
    });
  });
  (cfg.groups || []).forEach(g => {
    document.querySelectorAll<HTMLElement>(g.sel).forEach(box => {
      box.dataset.pmGroup = g.kind || '';
      if (g.step) box.style.setProperty('--step', `${g.step}ms`);
      [...box.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i)));
      // снять анимацию после окончания, чтобы вернуть hover-эффекты детей
      const total = (box.children.length * (g.step || 90)) + 1500;
      box.addEventListener('pm-start', () => setTimeout(() => box.classList.add('pm-done'), total), { once: true });
      observed.push(box);
    });
  });
  if (cfg.reveal) document.querySelectorAll<HTMLElement>(cfg.reveal).forEach(el => { el.dataset.pmReveal = ''; observed.push(el); });

  document.addEventListener('animationend', e => {
    const t = e.target as HTMLElement;
    if (t.dataset && 'pm' in t.dataset && t.classList.contains('pm-in')) t.classList.add('pm-done');
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target as HTMLElement;
      el.classList.add('pm-in');
      el.dispatchEvent(new Event('pm-start'));
      io.unobserve(el);
    });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  observed.forEach(el => io.observe(el));
}
