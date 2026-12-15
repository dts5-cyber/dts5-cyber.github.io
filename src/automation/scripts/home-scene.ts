// Главная: сцена 1000vh — hero-видео → распад кадра на 6 квадратов знака → сборка шапки →
// интро с медными глаголами → три карточки направлений (вариант C). Математика 1:1 из Main.dc.html.
import { clamp, r, lerp, easeInOutCubic as ease } from './scene';
import { directionHref } from '../../data/routes';

export const INTRO_TEXT =
  'Развиваем производство, контролируем качество, обеспечиваем предприятия всем необходимым — для технологического будущего промышленности.';
const KEY = ['развиваем', 'контролируем', 'обеспечиваем'];
// «Медь из херо» — утверждённый вариант выделения глаголов
const COPPER = '#FFF1E2 0%, #FFD190 16%, #F19E65 34%, #B05A33 50%, #FFE4C8 72%, #E6895B 100%';

export const CARD_STARTS = [4.6, 5.9, 7.2];

export const CARDS = [
  { title: 'РАЗВИВАТЬ', label: 'Развитие производства', text: 'Роботизируем участки, внедряем цифровые решения и ИИ, консультируем по развитию производства.', links: ['Автоматизация', 'Цифровизация и AI', 'Консалтинг'], alt: 'Роботизированная ячейка в цеху' },
  { title: 'КОНТРОЛИРОВАТЬ', label: 'Качество и соответствие', text: 'Контролируем качество продукции и поставщиков, обеспечиваем единство измерений, сертифицируем системы менеджмента.', links: ['Контроль качества', 'Метрологическая служба', 'Сертификация'], alt: 'Метролог за аттестацией испытательного оборудования' },
  { title: 'ОБЕСПЕЧИВАТЬ', label: 'Снабжение и оборудование', text: '[Одна строка о направлении — формулировку даёт подразделение.]', links: ['Оборудование «Эталон»', 'Снабжение', 'Полиграфия'], alt: 'Оборудование «Эталон», склад и отгрузка' },
].map((c) => ({ ...c, links: c.links.map((t) => ({ t, href: directionHref(t) })) }));

export const DOT_LABELS = ['Развивать', 'Контролировать', 'Обеспечивать'];

export const introWords = () =>
  INTRO_TEXT.split(' ').map((w) => ({ text: w, key: KEY.includes(w.replace(/[^а-яё]/gi, '').toLowerCase()) }));

export const HEADER_BASE =
  'position: fixed; top: 0; left: 0; right: 0; z-index: 50; height: 84px; padding: 0 4vw; display: flex; align-items: center; justify-content: space-between; ';

/** Все вычисляемые стили сцены для прокрутки y при окне W×vh. */
export function homeVals(y: number, W: number, vh: number): Record<string, string> {
  const D = y / vh;
  const seg = (a: number, b: number) => clamp((D - a) / (b - a));
  const out: Record<string, string> = {};

  // HERO: 0 → 1.3 экрана видео перематывается; затем кадр распадается
  out.heroText = 'position: absolute; left: 4vw; bottom: 8vh; max-width: 44vw; z-index: 2; transform: translateY(' + r(-seg(0.6, 1.2) * 60) + 'px); opacity: ' + r(1 - seg(0.6, 1.15)) + ';';
  // Кадр распадается на 6 квадратов знака (шаг = 1,25 стороны), затем квадраты улетают в знак логотипа в шапке
  const H = vh;
  const sq = Math.min(W, H) * 0.14, step = sq * 1.25, tot = sq + step * 2;
  const ox = W / 2 - tot / 2, oy = H / 2 - tot / 2;
  const hsq = 40 * 54 / 200, hstep = 40 * 67.5 / 200, hx = W * 0.04, hy = 22;
  const cells = [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [2, 2]];
  const d: string[] = [];
  const fLast = ease(seg(2.3 + 5 * 0.045, 2.8 + 5 * 0.045));
  cells.forEach((c, i) => {
    const m = ease(seg(1.3 + i * 0.035, 2.05 + i * 0.035));
    const f = ease(seg(2.3 + i * 0.045, 2.8 + i * 0.045));
    const tx = ox + c[0] * step, ty = oy + c[1] * step;
    let x = lerp(0, tx, m), yy = lerp(0, ty, m), w = lerp(W, sq, m), h = lerp(H, sq, m);
    x = lerp(x, hx + c[0] * hstep, f); yy = lerp(yy, hy + c[1] * hstep, f);
    w = lerp(w, hsq, f); h = lerp(h, hsq, f);
    if (fLast < 0.995) d.push('M' + r(x) + ' ' + r(yy) + 'H' + r(x + w) + 'V' + r(yy + h) + 'H' + r(x) + 'Z');
  });
  const k = ease(seg(1.3, 2.1));
  out.frameStyle = "position: absolute; inset: 0; z-index: 1; clip-path: path('" + (d.length ? d.join(' ') : 'M0 0Z') + "'); opacity: " + (d.length ? 1 : 0) + ';';
  out.gradStyle = 'position: absolute; inset: 0; background: linear-gradient(60deg, rgba(8,8,9,.85) 0%, rgba(8,8,9,.4) 35%, rgba(8,8,9,0) 60%); opacity: ' + r(1 - k) + ';';

  // Шапка собирается из прилетевших квадратов: знак → надпись → пункты меню
  const markIn = seg(2.86, 3.02), wordIn = ease(seg(2.98, 3.4));
  const hBase = 'position: absolute; left: 0; top: 0; height: 40px; width: auto; display: block; ';
  out.hMark = hBase + 'clip-path: inset(0 79% 0 0); opacity: ' + r(markIn) + ';';
  out.hWord = hBase + 'clip-path: inset(0 ' + r((1 - wordIn) * 73) + '% 0 27%); opacity: ' + r(wordIn > 0 ? 1 : 0) + '; transform: translateX(' + r((1 - wordIn) * -14) + 'px);';
  [0, 1, 2, 3, 4].forEach((i) => {
    const t = ease(seg(3.12 + i * 0.07, 3.45 + i * 0.07));
    out['hNav' + i] = 'display: inline-block; opacity: ' + r(t) + '; transform: translateY(' + r((1 - t) * -14) + 'px); pointer-events: ' + (t > 0.5 ? 'auto' : 'none') + ';' + (i === 4 ? '; margin-left: -8px;' : '');
  });
  out.header = HEADER_BASE + (D > 3.45
    ? 'background: rgba(13,13,14,.8); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: background .3s;'
    : 'background: transparent; transition: background .3s;');

  // ИНТРО
  const parts = introWords();
  const reveal = seg(3.1, 4.1);
  const outT = ease(seg(4.25, 4.6));
  const N = parts.length;
  parts.forEach((p, i) => {
    const t = clamp(reveal * N * 1.15 - i);
    const u = ease(clamp((reveal * N * 1.15 - i) / 3));
    out['w' + i] = 'opacity: ' + r(0.16 + (p.key ? 0.84 : 0.34) * t) + ';' + (p.key ? ' white-space: nowrap;' : '');
    out['wk' + i] = p.key
      ? ' background: linear-gradient(100deg, ' + COPPER + '); background-size: 200% 100%; background-position: ' + r((1 - u) * 100) + '% 0; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;'
      : '';
  });
  out.introStyle = 'position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 36px; padding: 0 8vw; opacity: ' + r(seg(2.95, 3.2) * (1 - outT)) + '; transform: translateY(' + r(-outT * 80) + 'px); pointer-events: none;';

  // КАРТОЧКИ · вариант C — фото на всю карточку
  const es: number[] = [];
  CARDS.forEach((c, i) => {
    const s = CARD_STARTS[i];
    const e = ease(seg(s, s + 0.85));
    es.push(e);
    const p = i < 2 ? ease(seg(CARD_STARTS[i + 1], CARD_STARTS[i + 1] + 0.85)) : 0;
    const late = ease(seg(s + 0.35, s + 1.05));
    c.links.forEach((_, j) => {
      const o = clamp(late * 1.8 - j * 0.16);
      out['c' + i + 'l' + j] = 'opacity: ' + r(o) + '; transform: translateY(' + r((1 - o) * 16) + 'px);';
    });
    out['c' + i + 'Wrap'] = 'position: absolute; left: 4vw; right: 4vw; top: calc(84px + 2vh); bottom: 3vh; border-radius: 16px; overflow: hidden; background: #141415; z-index: ' + (i + 3) + '; clip-path: inset(' + r((1 - e) * 100) + '% 0 0 0 round 16px); filter: brightness(' + r(1 - p * 0.55) + ');';
    out['c' + i + 'Media'] = ' transform: scale(' + r(1.14 - 0.14 * e) + ');';
    out['c' + i + 'Title'] = 'margin: 0; font-size: clamp(52px, 6.4vw, 124px); line-height: .92; font-weight: 500; letter-spacing: -.05em; white-space: nowrap; transform: translateY(' + r((1 - late) * 40) + 'px); opacity: ' + r(late) + ';';
    out['c' + i + 'Text'] = 'margin: 0; font-size: clamp(17px, 1.4vw, 22px); line-height: 1.4; max-width: 36ch; opacity: ' + r(late) + ';';
    // Неоткрытая карточка не должна ловить фокус клавиатуры
    out['c' + i + 'Inert'] = e > 0.5 ? '1' : '0';
  });

  const active = es[2] > 0.5 ? 2 : es[1] > 0.5 ? 1 : 0;
  const accent = '#F4F3EF';
  DOT_LABELS.forEach((_, i) => {
    const on = i === active;
    out['d' + i] = 'width: 10px; height: 10px; padding: 0; border-radius: 50%; cursor: pointer; border: 1.5px solid ' + (on ? accent : 'rgba(244,243,239,.75)') + '; background: ' + (on ? accent : 'transparent') + ';';
  });
  out.dotsStyle = 'position: absolute; right: 2vw; top: 50%; transform: translateY(-50%); z-index: 10; display: flex; flex-direction: column; gap: 22px; opacity: ' + r(seg(4.5, 4.9)) + ';';
  out.active = String(active);
  return out;
}
