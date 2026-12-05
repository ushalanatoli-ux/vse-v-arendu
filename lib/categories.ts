import type { Category } from '@/types/db';

export const CATEGORIES: { key: Category; title: string; description: string }[] = [
  { key: 'instrument', title: 'Инструмент', description: 'Аренда электро- и ручного инструмента в Беларуси' },
  { key: 'stroytehnika', title: 'Стройтехника', description: 'Аренда строительной техники: бетономешалки, вибраторы, генераторы' },
  { key: 'oborudovanie', title: 'Оборудование', description: 'Аренда профессионального оборудования для бизнеса и дома' },
];

export function isCategory(v: string): v is Category {
  return CATEGORIES.some(c => c.key === v);
}

export function categoryTitle(key: Category) {
  return CATEGORIES.find(c => c.key === key)?.title ?? key;
}