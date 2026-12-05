import { describe, it, expect } from 'vitest';
import { slugify, uniqueSlug } from '../lib/slug';

describe('slugify', () => {
  it('транслитерирует кириллицу', () => {
    expect(slugify('Перфоратор Bosch')).toBe('perforator-bosch');
  });
  it('убирает лишние символы', () => {
    expect(slugify('Бетономешалка 200л!!!')).toBe('betonomeshalka-200l');
  });
  it('обрезает до 80 символов', () => {
    expect(slugify('a'.repeat(200)).length).toBe(80);
  });
});

describe('uniqueSlug', () => {
  it('возвращает базовый если свободен', () => {
    expect(uniqueSlug('Дрель', new Set())).toBe('drel');
  });
  it('добавляет суффикс при совпадении', () => {
    expect(uniqueSlug('Дрель', new Set(['drel']))).toBe('drel-2');
  });
  it('добавляет следующий свободный', () => {
    expect(uniqueSlug('Дрель', new Set(['drel', 'drel-2']))).toBe('drel-3');
  });
});