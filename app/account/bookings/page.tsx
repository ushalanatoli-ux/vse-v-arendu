import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import BookingStatusActions from './BookingStatusActions';
import { formatDate } from '@/lib/utils';
import { BOOKING_STATUS_LABELS } from '@/lib/statuses';
import type { BookingStatus } from '@/types/db';

export const dynamic = 'force-dynamic';

export default async function BookingsPage() {
  const user = await requireUser();
  const sb = createClient();
  const { data: bookings } = await sb.from('bookings')
    .select('*, listings!inner(title,user_id)')
    .eq('listings.user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Входящие заявки</h2>
      <div className="card divide-y">
        {(bookings ?? []).map(b => (
          <div key={b.id} className="p-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-medium">{b.listings?.title}</div>
                <div className="text-sm">Клиент: {b.client_name}, {b.client_phone}</div>
                <div className="text-sm">{formatDate(b.start_date)} — {formatDate(b.end_date)}</div>
                {b.comment && <div className="text-sm text-slate-500">«{b.comment}»</div>}
              </div>
              <div className="text-right">
                <span className="text-xs px-2 py-1 rounded bg-slate-100">
                  {BOOKING_STATUS_LABELS[b.status as BookingStatus]}
                </span>
                <BookingStatusActions id={b.id} current={b.status as BookingStatus} />
              </div>
            </div>
          </div>
        ))}
        {(bookings ?? []).length === 0 && <div className="p-6 text-center text-slate-500">Нет заявок.</div>}
      </div>
    </div>
  );
}