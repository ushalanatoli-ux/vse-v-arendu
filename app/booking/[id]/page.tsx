import { notFound } from 'next/navigation';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { formatDate } from '@/lib/utils';
import ReviewForm from '@/components/ReviewForm';
import { BOOKING_STATUS_LABELS } from '@/lib/statuses';
import type { BookingStatus } from '@/types/db';

export const dynamic = 'force-dynamic';

export default async function BookingPage({ params }: { params: { id: string } }) {
  // Запрашиваем заявку вместе с данными карточки и арендодателя
  const { data: booking } = await supabaseAdmin
    .from('bookings')
    .select(`
      id, status, start_date, end_date, comment, client_name,
      listings (
        title, city, category, slug,
        users ( name, email )
      )
    `)
    .eq('id', params.id)
    .maybeSingle();

  if (!booking) notFound();

  const listing = (booking as any).listings;
  const landlord = listing?.users;
  const landlordName = landlord?.name || 'Арендодатель';

  return (
    <div className="container-x py-8 max-w-xl">
      <h1 className="text-2xl font-bold mb-4">Заявка #{booking.id.slice(0, 8)}</h1>

      <div className="card p-4 space-y-2 mb-4">
        <div><b>Товар:</b> {listing?.title}</div>
        <div><b>Город:</b> {listing?.city === 'minsk' ? 'Минск' : 'Брест'}</div>
        <div><b>Даты:</b> {formatDate(booking.start_date)} — {formatDate(booking.end_date)}</div>
        <div>
          <b>Статус:</b>{' '}
          <span className="font-medium text-brand">
            {BOOKING_STATUS_LABELS[booking.status as BookingStatus]}
          </span>
        </div>
        
        {/* Добавили имя арендодателя */}
        <div><b>Арендодатель:</b> {landlordName}</div>
        
        <div><b>Клиент:</b> {booking.client_name}</div>
        {booking.comment && <div><b>Комментарий:</b> {booking.comment}</div>}
        <div className="text-sm text-slate-500 mt-2">Оплата при получении.</div>
      </div>

      {booking.status === 'completed' ? (
        <ReviewForm bookingId={booking.id} />
      ) : (
        <p className="text-sm text-slate-500">
          Отзыв можно оставить после того, как арендодатель переведёт заявку в статус
          «Завершена».
        </p>
      )}
    </div>
  );
}