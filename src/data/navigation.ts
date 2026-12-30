import { ROUTES } from './routes';
import { contacts } from './contacts';

export type Page = 'Contacts' | 'Main' | 'History' | 'QualityManagement' | 'Career' | 'Automation' | 'Material' | 'News' | 'QualityControl' | 'Quality'
  | 'Supply' | 'Digital' | 'Etalon' | 'Metrology' | 'Printing' | 'Consulting';

export interface HeaderMenu {
  id: 'company' | 'solutions';
  groups: { name?: string; items: { label: string; href: string; active?: boolean }[] }[];
}

interface NavLink {
  label: string;
  href?: string;
  active?: boolean;
  dropdown?: HeaderMenu;
}

const qualityManagement = { label: 'Система менеджмента качества', href: ROUTES.qualityManagement };
const companyExternalLinks = [
  { label: 'Раскрытие информации', href: 'https://e-disclosure.azipi.ru/organization/personal-pages/761298/' },
  { label: 'Закупки', href: 'http://www.etprf.ru/' },
];

export const footerLinks: {
  company: NavLink; about: NavLink[];
  contacts: NavLink; privacy: NavLink; social: NavLink[];
} = {
  company: { label: 'Техприемка', href: ROUTES.home },
  about: [
    { label: 'История', href: ROUTES.history },
    qualityManagement,
    ...companyExternalLinks,
    { label: 'Кадровая политика' },
    { label: 'Противодействие коррупции' },
  ],
  contacts: { label: 'Контакты', href: ROUTES.contacts },
  privacy: { label: 'Политика обработки персональных данных' },
  social: [
    { label: 'Telegram', href: 'https://t.me/rttechpriemka' },
    { label: 'ВКонтакте', href: 'https://vk.ru/rostec_techpriemka' },
  ],
};

// Сохраняем доступность ссылок на согласованных страницах демо.
export function navigation(page: Page) {
  const isContacts = page === 'Contacts';
  const isCompany = page === 'History' || page === 'QualityManagement';
  const home = page === 'Main';
  const career = page === 'Career';
  const usesHashPlaceholders = career || page === 'Automation' || page === 'Consulting';
  const jobs = { label: 'Карьера', href: ROUTES.career, active: career };
  const press = { label: 'Пресс-центр', href: '/news/' };
  const action = {
    label: isContacts ? 'Обратная связь' : career ? 'Оставить резюме' : 'Подобрать решение',
    href: career ? '#resume' : (page === 'News' || isCompany) ? '/#contact' : page === 'Material' ? ROUTES.metrology + '#contact' : '#contact',
  };
  const headerSolutions = [
    { label: 'Автоматизация', href: ROUTES.automation },
    { label: 'Цифровизация и AI', href: ROUTES.digital, active: page === 'Digital' },
    { label: 'Консалтинг', href: ROUTES.consulting, active: page === 'Consulting' },
    { label: 'Контроль качества', href: ROUTES.qualityControl, active: page === 'QualityControl' },
    { label: 'Метрологическая служба', href: ROUTES.metrology, active: page === 'Metrology' },
    { label: 'Сертификация', href: ROUTES.quality },
    { label: 'Средства измерений', href: ROUTES.etalon },
    { label: 'Снабжение', href: ROUTES.supply },
    { label: 'Полиграфия', href: ROUTES.printing, active: page === 'Printing' },
  ];
  const companyLinks = [
    { label: 'История', href: ROUTES.history, active: page === 'History' },
    { ...qualityManagement, active: page === 'QualityManagement' },
    ...companyExternalLinks,
  ];
  const solutionGroups = ['Развивать', 'Контролировать', 'Обеспечивать'].map((name, i) => ({
    name,
    // Astro Preview использует trailingSlash: 'never' для внутренних страниц.
    items: headerSolutions.slice(i * 3, i * 3 + 3).map(({label, href}) => ({label, href: href.replace(/\/$/, '')})),
  }));
  const header: NavLink[] = [
    {
      label: 'РТ-Техприемка', href: ROUTES.home, active: isCompany,
      dropdown: { id: 'company', groups: [{ items: companyLinks }] },
    },
    {
      label: 'Решения', dropdown: { id: 'solutions', groups: solutionGroups },
      active: !isContacts && !home && !career && page !== 'Material' && page !== 'News' && !isCompany,
    },
    jobs,
    press,
  ];
  // В подвале оставляем прежние заглушки демо-страниц.
  const solutions: NavLink[] = headerSolutions.map(item =>
    page === 'Automation' && item.href === ROUTES.printing
      ? { ...item, href: undefined } : item
  );
  const directLinks = isContacts || isCompany || usesHashPlaceholders || page === 'QualityControl';
  function link(href?: string, className = '') {
    if (href || usesHashPlaceholders) return { href: href || '#', class: className || undefined };
    return { class: (className + ' placeholder-link').trim(), 'aria-disabled': 'true', title: 'Раздел пока не подготовлен' };
  }
  return {
    header, jobs, press, action, solutions, link,
    headerSolutions,
    logoSize: usesHashPlaceholders ? { width: 200, height: 40 } : {},
    phone: directLinks ? 'tel:' + contacts.phone.replace(/[^+0-9]/g, '') : undefined,
    email: directLinks || page === 'Supply' ? 'mailto:' + contacts.email : undefined,
    directions: { label: 'Решения для бизнеса', href: directLinks ? ROUTES.directions : undefined },
  };
}
