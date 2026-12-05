import type { BookingStatus, ListingStatus } from '@/types/db';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  new: 'Новая',
  confirmed: 'Подтверждена',
  declined: 'Отклонена',
  completed: 'Завершена',
  cancelled: 'Отменена',
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  active: 'Активна',
  hidden: 'Скрыта',
  archived: 'В архиве',
};
