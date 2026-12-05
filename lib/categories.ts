import type { Category } from '@/types/db';

export interface CategoryConfig {
  key: Category;
  title: string;
  description: string;
  icon: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryConfig[] = [
  { 
    key: 'instrument', 
    title: 'Инструмент', 
    description: 'Аренда электро- и ручного инструмента',
    icon: '🛠️',
    subcategories: [
      'Электродрели и строительные миксеры', 'Перфораторы', 'Наборы ручных инструментов',
      'Шуруповерты, гайковерты, винтоверты', 'Аккумуляторы и зарядные устройства', 'Строительные миксеры',
      'Угловые шлифмашины (болгарки)', 'Шлифмашины', 'Полировальные машины',
      'Мультифункциональные шлифмашины', 'Дисковые пилы', 'Сабельные пилы',
      'Лобзики', 'Рубанки', 'Строительный, слесарный, монтажный инструмент',
      'Органайзеры и системы хранения', 'Фрезеры', 'Промышленные фены',
      'Термоклеевые пистолеты', 'Граверы', 'Хозяйственные пылесосы',
      'Электрические краскораспылители', 'Штроборезы', 'Плиткорезы',
      'Паяльники и паяльные лампы', 'Аппараты для сварки труб', 'Электрические отбойные молотки',
      'Электрические ножницы по металлу', 'Шлифователи, гвоздозабиватели', 'Диагностические тепловизоры и пирометры'
    ]
  },
  { 
    key: 'stroytehnika', 
    title: 'Стройтехника', 
    description: 'Аренда строительной техники',
    icon: '🚜',
    subcategories: ['Генераторы', 'Виброплиты', 'Леса и вышки', 'Компрессоры', 'Сварочные аппараты']
  },
  { 
    key: 'oborudovanie', 
    title: 'Оборудование', 
    description: 'Профессиональное оборудование',
    icon: '⚙️',
    subcategories: ['Клининговое оборудование', 'Пищевое оборудование', 'Станки', 'Измерительные приборы']
  },
];

export function isCategory(v: string): v is Category {
  return CATEGORIES.some(c => c.key === v);
}

export function categoryTitle(key: Category) {
  return CATEGORIES.find(c => c.key === key)?.title ?? key;
}

export function getSubcategories(key: Category) {
  return CATEGORIES.find(c => c.key === key)?.subcategories ?? [];
}