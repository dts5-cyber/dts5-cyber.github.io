// Общие блоки страниц направлений: сцена «О предприятии», стопка карточек, FAQ, кросс-продажи.
// Тайминги 1:1 из Etalon.dc.html / Quality.dc.html / Supply.dc.html.
import { clamp, r, easeInOutCubic as ease } from './scene';

/** «О предприятии»: фото на весь экран сжимается влево, справа по очереди въезжают карточки. asp — прогресс секции 0…1. */
export function aboutVals(asp: number, cards = 3): Record<string, string> {
  const ae = ease(clamp(asp / 0.32));
  const out: Record<string, string> = {
    asPanel: 'position: absolute; left: 0; top: 2.4vh; bottom: 3vh; width: calc(' + r(50 + 50 * (1 - ae)) + '% - ' + r(8 * ae) + 'px); border-radius: ' + r(6 + 10 * ae) + 'px; overflow: hidden; background: #141415; pointer-events: auto;',
    asPhoto: 'transform: scale(' + r(1.08 - 0.08 * ae) + '); transform-origin: 50% 50%;',
    asH: 'margin: 0; font-size: ' + r(6.6 - 3.1 * ae) + 'vw; line-height: .96; font-weight: 500; letter-spacing: -.045em; max-width: ' + r(17 + 1 * ae) + 'ch;',
  };
  for (let k = 0; k < cards; k++) {
    const kq = ease(clamp((asp - 0.36 - k * 0.16) / 0.16));
    out['asK' + k] = 'opacity: ' + r(kq) + '; transform: translateY(' + r((1 - kq) * 40) + 'px);';
  }
  return out;
}

export interface StackTiming {
  starts: number[]; // начало каждой карточки, первая = -1 (видна сразу)
  inSpan: number; // длительность наезда
  dimSpan: number; // длительность затемнения предыдущей
  lateOff: number; // задержка текста
  lateSpan: number;
}
// Эталон: [-1, .3, .64], .24/.24, .1/.2 · Кволити+: 4 карточки, .24/.2 · Техпоставка: 6 карточек, .15/.15, .06/.1
export const STACK_ETALON: StackTiming = { starts: [-1, 0.3, 0.64], inSpan: 0.24, dimSpan: 0.24, lateOff: 0.1, lateSpan: 0.2 };

/** Стопка «карточка на экран»: следующая карточка наезжает clip-path снизу. sp — прогресс секции. */
export function stackVals(sp: number, t: StackTiming): Record<string, string> {
  const out: Record<string, string> = {};
  const { starts } = t;
  const n = starts.length;
  for (let i = 0; i < n; i++) {
    const e = i === 0 ? 1 : ease(clamp((sp - starts[i]) / t.inSpan));
    const nx = i < n - 1 ? ease(clamp((sp - starts[i + 1]) / t.dimSpan)) : 0;
    const late = i === 0 ? 1 : ease(clamp((sp - starts[i] - t.lateOff) / t.lateSpan));
    out['stL' + i] = 'position: absolute; left: 4vw; right: 4vw; top: 2vh; bottom: 3vh; border-radius: 16px; overflow: hidden; background: #141415; z-index: ' + (i + 1) + '; clip-path: inset(' + r((1 - e) * 100) + '% 0 0 0 round 16px); filter: brightness(' + r(1 - nx * 0.55) + ');';
    out['stM' + i] = 'transform: scale(' + r(1.14 - 0.14 * e) + ');';
    out['stT' + i] = 'margin: 0; font-size: clamp(52px, 6.4vw, 124px); line-height: .92; font-weight: 500; letter-spacing: -.05em; white-space: nowrap; transform: translateY(' + r((1 - late) * 40) + 'px); opacity: ' + r(late) + ';';
    out['stB' + i] = 'position: absolute; left: 2.8vw; right: 2.8vw; bottom: 3.6vh; display: flex; flex-direction: column; gap: 2.6vh; opacity: ' + r(late) + '; transform: translateY(' + r((1 - late) * 16) + 'px);';
    out['stOn' + i] = e > 0.5 ? '1' : '0';
  }
  return out;
}

/** FAQ: аккордеон, fq — открытый вопрос (-1 — все закрыты). */
export function faqVals(fq: number, count: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < count; i++) {
    const on = fq === i;
    out['fqIco' + i] = 'width: 44px; height: 44px; border-radius: 4px; border: 1px solid ' + (on ? '#F4F3EF' : 'rgba(244,243,239,.4)') + '; display: flex; align-items: center; justify-content: center; justify-self: end; transition: border-color .25s;';
    out['fqIcoS' + i] = 'display: block; transform: rotate(' + (on ? 45 : 0) + 'deg); transition: transform .35s cubic-bezier(.2,.7,0,1);';
    out['fqWrap' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows .5s cubic-bezier(.2,.7,0,1), opacity .35s;';
  }
  return out;
}

/** Кросс-продажи: карточки бенто проявляются по очереди. xp = clamp((0.95h − top) / 0.5h). */
export function xsellVals(xp: number, areas: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  areas.forEach((a, i) => {
    const xe = ease(clamp(xp * 1.6 - i * 0.14));
    out['xsC' + i] = a + ' opacity: ' + r(xe) + '; transform: translateY(' + r((1 - xe) * 36) + 'px);';
  });
  return out;
}

/** Кейсы: cs — выбранное предприятие. */
export function caseVals(cs: number, n: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < n; i++) {
    const on = cs === i;
    out['csC' + i] = 'position: relative; min-height: clamp(120px, 15vh, 170px); display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 8px; padding: 22px 70px 22px 24px; border: 0; border-right: 1px solid #2C2C2E; border-bottom: 1px solid #2C2C2E; background: ' + (on ? 'rgba(244,243,239,.06)' : 'transparent') + '; color: #F4F3EF; font-family: inherit; cursor: pointer; opacity: ' + (on ? 1 : 0.6) + '; transition: background .3s, opacity .3s;';
    out['csQ' + i] = 'position: absolute; right: 14px; top: 14px; width: 26px; height: 26px; border-radius: 3px; display: flex; align-items: center; justify-content: center; transition: background .3s, color .3s; ' + (on ? 'background: #F4F3EF; color: #0D0D0E;' : 'border: 1px solid rgba(244,243,239,.45); color: #F4F3EF;');
    out['csL' + i] = 'position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: #F4F3EF; transform-origin: left; transform: scaleX(' + (on ? 1 : 0) + '); transition: transform .4s cubic-bezier(.2,.7,0,1);';
    out['csI' + i] = 'opacity: ' + (on ? 1 : 0) + '; transform: scale(' + (on ? 1 : 1.04) + '); transition: opacity .6s ease, transform 1.2s cubic-bezier(.2,.7,0,1);';
  }
  return out;
}
