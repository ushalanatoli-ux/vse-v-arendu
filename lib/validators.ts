import { z } from 'zod';

export const bookingSchema = z.object({
  listing_id: z.string().uuid(),
  client_name: z.string().min(2, 'Укажите имя').max(120),
  client_phone: z.string().regex(/^\+375\d{9}$/, 'Телефон в формате +375XXXXXXXXX'),
  client_email: z.string().email('Некорректный email').optional().or(z.literal('')),
  start_date: z.string().min(10),
  end_date: z.string().min(10),
  comment: z.string().max(1000).optional().or(z.literal('')),
}).refine(d => new Date(d.end_date) >= new Date(d.start_date), {
  message: 'Дата окончания не раньше начала',
  path: ['end_date'],
});

export const reviewSchema = z.object({
  booking_id: z.string().uuid(),
  client_phone: z.string().regex(/^\+375\d{9}$/, 'Телефон в формате +375XXXXXXXXX'),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().max(1500).optional().or(z.literal('')),
});

export const listingSchema = z.object({
  title: z.string().min(3).max(150),
  category: z.enum(['instrument', 'stroytehnika', 'oborudovanie']),
  subcategory: z.string().max(80).optional().or(z.literal('')),
  city: z.enum(['minsk', 'brest']),
  price_per_day: z.coerce.number().min(0),
  price_week: z.coerce.number().min(0).optional().nullable(),
  price_month: z.coerce.number().min(0).optional().nullable(),
  deposit: z.coerce.number().min(0).optional().nullable(),
  description: z.string().min(20),
  kit: z.string().max(2000).optional().or(z.literal('')),
  delivery_info: z.string().max(500).optional().or(z.literal('')),
  delivery_available: z.coerce.boolean().default(false),
  status: z.enum(['active', 'hidden', 'archived']).default('active'),
});