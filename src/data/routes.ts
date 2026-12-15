// Роуты сайта. Ещё не собранные направления ведут на '#' (заглушки, см. README-HANDOFF → «Открытые вопросы»).
export const ROUTES = {
  home: '/',
  career: '/career',
  directions: '/#directions',
  automation: '/solutions/automation/',
  digital: '/solutions/digital',
  metrology: '/solutions/metrology',
  printing: '/solutions/printing',
  etalon: '/solutions/etalon',
  quality: '/solutions/quality',
  supply: '/solutions/supply',
} as const;

/** Ссылка на направление по его названию в макете. */
export function directionHref(name: string): string {
  if (name === 'Автоматизация') return ROUTES.automation;
  if (name.includes('Эталон')) return ROUTES.etalon;
  if (name === 'Сертификация') return ROUTES.quality;
  if (name === 'Снабжение') return ROUTES.supply;
  return '#';
}
