import {
  Wrench,
  Truck,
  Settings,
  Hammer,
  Zap,
  Scissors,
  Flame,
  Wind,
  Battery,
  Ruler,
  PenTool,
  Thermometer,
  RotateCw,
  Layers,
  SprayCan,
  Cog,
  Utensils,
  Disc3,
  ArrowUpFromLine,
  CircleDot,
  Construction,
  Fan,
  Box,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '@/types/db';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  instrument: Wrench,
  stroytehnika: Truck,
  oborudovanie: Settings,
};

const SUBCATEGORY_ICONS: Record<string, LucideIcon> = {
  // --- Инструмент ---
  'Электродрели и строительные миксеры': Zap,
  'Перфораторы': Hammer,
  'Наборы ручных инструментов': Wrench,
  'Шуруповерты, гайковерты, винтоверты': Zap,
  'Аккумуляторы и зарядные устройства': Battery,
  'Строительные миксеры': RotateCw,
  'Угловые шлифмашины (болгарки)': Disc3,
  'Шлифмашины': Disc3,
  'Полировальные машины': Disc3,
  'Мультифункциональные шлифмашины': Disc3,
  'Дисковые пилы': Scissors,
  'Сабельные пилы': Scissors,
  'Лобзики': Scissors,
  'Рубанки': PenTool,
  'Строительный, слесарный, монтажный инструмент': Wrench,
  'Органайзеры и системы хранения': Box,
  'Фрезеры': Cog,
  'Промышленные фены': Wind,
  'Термоклеевые пистолеты': Flame,
  'Граверы': PenTool,
  'Хозяйственные пылесосы': Fan,
  'Электрические краскораспылители': SprayCan,
  'Штроборезы': Ruler,
  'Плиткорезы': Scissors,
  'Паяльники и паяльные лампы': Flame,
  'Аппараты для сварки труб': Flame,
  'Электрические отбойные молотки': Hammer,
  'Электрические ножницы по металлу': Scissors,
  'Шлифователи, гвоздозабиватели': Disc3,
  'Диагностические тепловизоры и пирометры': Thermometer,
  'Генераторы': Zap,
  'Виброплиты': Layers,
  'Бетономешалки': RotateCw,
  'Компрессоры': Wind,
  'Сварочные аппараты': Flame,
  'Тепловые пушки': Flame,
  'Мотобуры': RotateCw,
  // --- Стройтехника ---
  'Мини-экскаваторы': Truck,
  'Гусеничные экскаваторы': Truck,
  'Экскаваторы-погрузчики': Truck,
  'Автокраны': Construction,
  'Автовышки (подъемники)': ArrowUpFromLine,
  'Фронтальные погрузчики': Truck,
  'Телескопические погрузчики': Truck,
  'Бульдозеры': Truck,
  'Дорожные катки': CircleDot,
  'Ямобуры': RotateCw,
  'Самосвалы': Truck,
  // --- Оборудование ---
  'Клининговое оборудование': SprayCan,
  'Пищевое оборудование': Utensils,
  'Станки': Cog,
  'Измерительные приборы': Ruler,
};

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = CATEGORY_ICONS[category] ?? Box;
  return <Icon className={className} strokeWidth={1.75} />;
}

export function SubcategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SUBCATEGORY_ICONS[name] ?? Wrench;
  return <Icon className={className} strokeWidth={1.75} />;
}