import type { City } from '@/types/db';

export const CITIES: { key: City; title: string; prepositional: string }[] = [
  { key: 'minsk', title: 'Минск', prepositional: 'в Минске' },
  { key: 'brest', title: 'Брест', prepositional: 'в Бресте' },
];

export function isCity(v: string): v is City {
  return CITIES.some(c => c.key === v);
}

export function cityTitle(key: City) {
  return CITIES.find(c => c.key === key)?.title ?? key;
}