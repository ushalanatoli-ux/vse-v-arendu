import { supabaseAdmin } from '@/lib/supabase/admin';
import { formatDate } from '@/lib/utils';
import { BOOKING_STATUS_LABELS } from '@/lib/statuses';
import type { BookingStatus } from '@/types/db';

export const dynamic = 'force-dynamic';

export default async function AdminBookings() {
  const { data } = await supabaseAdmin
    .from('bookings')
    .select('*, listings(title,users(email))')
    .order('created_at', { ascending: false })
    .limit(200);

  return (
    <div className="card divide-y">
      {(data ?? []).map((b: any) => (
        <div key={b.id} className="p-3">
          <div className="text-sm text-slate-500">
            #{b.id.slice(0, 8)} · {formatDate(b.created_at)}
          </div>
          <div className="font-medium">{b.listings?.title}</div>
          <div className="text-sm">
            Клиент: {b.client_name}, {b.client_phone} · {formatDate(b.start_date)}—
            {formatDate(b.end_date)}
          </div>
          <div className="text-xs text-slate-500">
            Арендодатель: {b.listings?.users?.email ?? '—'} · Статус: {BOOKING_STATUS_LABELS[b.status as BookingStatus]}
          </div>
        </div>
      ))}
      {(data ?? []).length === 0 && (
        <div className="p-6 text-center text-slate-500">Нет сделок.</div>
      )}
    </div>
  );
}
