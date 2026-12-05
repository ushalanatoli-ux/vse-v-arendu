import { describe, it, expect } from 'vitest';
import { bookingSchema, reviewSchema, listingSchema } from '../lib/validators';

describe('bookingSchema', () => {
  const base = {
    listing_id: '11111111-1111-1111-1111-111111111111',
    client_name: 'Иван',
    client_phone: '+375291234567',
    start_date: '2026-01-01',
    end_date: '2026-01-05',
  };
  it('принимает корректные данные', () => {
    expect(bookingSchema.safeParse(base).success).toBe(true);
  });
  it('требует телефон +375', () => {
    expect(bookingSchema.safeParse({ ...base, client_phone: '80291234567' }).success).toBe(false);
  });
  it('проверяет даты', () => {
    expect(bookingSchema.safeParse({ ...base, end_date: '2025-12-31' }).success).toBe(false);
  });
});

describe('reviewSchema', () => {
  it('отклоняет рейтинг >5', () => {
    expect(reviewSchema.safeParse({
      booking_id: '11111111-1111-1111-1111-111111111111',
      client_phone: '+375291234567', rating: 6,
    }).success).toBe(false);
  });
});

describe('listingSchema', () => {
  it('требует описания >=20 символов', () => {
    const r = listingSchema.safeParse({
      title: 'Дрель', category: 'instrument', city: 'minsk',
      price_per_day: 10, description: 'коротко',
    });
    expect(r.success).toBe(false);
  });
});