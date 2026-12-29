// Роуты сайта. Ещё не собранные направления ведут на '#' (заглушки, см. README-HANDOFF → «Открытые вопросы»).
export const ROUTES = {
  home: '/',
  history: '/about/history',
  qualityManagement: '/about/quality-management-system',
  contacts: '/contacts/',
  career: '/career',
  directions: '/#directions',
  consulting: '/activities/konsalting/',
  automation: '/activities/automation/',
  digital: '/activities/digital-products-and-services/',
  metrology: '/activities/metrolog-service/',
  printing: '/solutions/printing',
  etalon: '/solutions/etalon',
  qualityControl: '/activities/quality-control/',
  quality: '/activities/certification/',
  supply: '/activities/mto/',
} as const;

/** Ссылка на направление по его названию в макете. */
export function directionHref(name: string): string {
  if (name === 'Консалтинг') return ROUTES.consulting;
  if (name === 'Цифровизация и AI') return ROUTES.digital;
  if (name === 'Метрологическая служба') return ROUTES.metrology;
  if (name === 'Автоматизация') return ROUTES.automation;
  if (name.includes('Эталон')) return ROUTES.etalon;
  if (name === 'Контроль качества') return ROUTES.qualityControl;
  if (name === 'Сертификация') return ROUTES.quality;
  if (name === 'Снабжение') return ROUTES.supply;
  return '#';
}
