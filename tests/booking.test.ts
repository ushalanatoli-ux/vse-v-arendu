import { describe, it, expect } from 'vitest';
import { normalizePhone } from '../lib/utils';

describe('normalizePhone', () => {
  it('8029... → +37529...', () => {
    expect(normalizePhone('80291234567')).toBe('+375291234567');
  });
  it('9 цифр → +375 + 9', () => {
    expect(normalizePhone('291234567')).toBe('+375291234567');
  });
  it('уже нормализован', () => {
    expect(normalizePhone('+375291234567')).toBe('+375291234567');
  });
  it('с пробелами и тире', () => {
    expect(normalizePhone('+375 29 123-45-67')).toBe('+375291234567');
  });
});