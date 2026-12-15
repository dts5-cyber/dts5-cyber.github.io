import { ROUTES } from './routes';
import { contacts } from './contacts';

export type Page = 'Main' | 'Career' | 'Automation' | 'Material' | 'Quality'
  | 'Supply' | 'Digital' | 'Etalon' | 'Metrology' | 'Printing';

interface NavLink {
  label: string;
  href?: string;
  active?: boolean;
  mobileDisabled?: boolean;
}

export const footerLinks: {
  company: NavLink; about: NavLink[]; news: NavLink;
  contacts: NavLink; privacy: NavLink; social: NavLink[];
} = {
  company: { label: 'Техприёмка' },
  about: [
    { label: 'История' },
    { label: 'Система менеджмента качества' },
    { label: 'Раскрытие информации' },
    { label: 'Закупки' },
    { label: 'Кадровая политика' },
    { label: 'Противодействие коррупции' },
  ],
  news: { label: 'Лента новостей' },
  contacts: { label: 'Контакты' },
  privacy: { label: 'Политика обработки персональных данных' },
  social: [{ label: 'Telegram' }, { label: 'ВКонтакте' }],
};

// Сохраняем доступность ссылок на согласованных страницах демо.
export function navigation(page: Page) {
  const home = page === 'Main';
  const career = page === 'Career';
  const usesHashPlaceholders = career || page === 'Automation';
  const jobs = { label: 'Карьера', href: ROUTES.career, active: career, mobileDisabled: true };
  const press = { label: 'Пресс-центр', href: undefined };
  const header: NavLink[] = [
    { label: 'РТ-Техприёмка', href: home ? undefined : ROUTES.home },
    { label: 'Решения', href: home ? '#directions' : ROUTES.directions, active: !home && !career && page !== 'Material' },
    jobs, press,
  ];
  const action = {
    label: career ? 'Оставить резюме' : 'Подобрать решение',
    href: career ? '#resume' : page === 'Material' ? ROUTES.metrology + '/#contact' : '#contact',
  };
  const solutions: NavLink[] = [
    { label: 'Автоматизация', href: page === 'Automation' ? ROUTES.automation.replace(/\/$/, '') : ROUTES.automation },
    { label: 'Цифровизация и AI', href: page === 'Digital' ? ROUTES.digital : undefined, active: page === 'Digital' },
    { label: 'Консалтинг' },
    { label: 'Контроль качества' },
    { label: 'Метрологическая служба', href: usesHashPlaceholders ? undefined : ROUTES.metrology, active: page === 'Metrology' },
    { label: 'Сертификация', href: ROUTES.quality },
    { label: 'Оборудование «Эталон»', href: ROUTES.etalon },
    { label: 'Снабжение', href: ROUTES.supply },
    { label: 'Полиграфия', href: page === 'Automation' ? undefined : ROUTES.printing, active: page === 'Printing' },
  ];
  function link(href?: string, className = '') {
    if (href || usesHashPlaceholders) return { href: href || '#', class: className || undefined };
    return { class: (className + ' placeholder-link').trim(), 'aria-disabled': 'true', title: 'Раздел пока не подготовлен' };
  }
  return {
    header, jobs, press, action, solutions, link,
    mobileMenu: !usesHashPlaceholders && page !== 'Quality',
    logoSize: usesHashPlaceholders ? { width: 200, height: 40 } : {},
    phone: usesHashPlaceholders ? 'tel:' + contacts.phone.replace(/[^+0-9]/g, '') : undefined,
    email: usesHashPlaceholders || page === 'Supply' ? 'mailto:' + contacts.email : undefined,
    directions: { label: 'Решения для бизнеса', href: usesHashPlaceholders ? ROUTES.directions : undefined },
  };
}
