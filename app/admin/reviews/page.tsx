import { createClient } from '@/lib/supabase/server';
import AdminReviewActions from './AdminReviewActions';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminReviews() {
  const sb = createClient();
  const { data } = await sb.from('reviews')
    .select('*, listings(title)')
    .order('created_at', { ascending: false });
  return (
    <div className="card divide-y">
      {(data ?? []).map((r: any) => (
        <div key={r.id} className="p-3 flex justify-between items-start">
          <div>
            <div className="text-brand">{'★'.repeat(r.rating)}</div>
            <div className="text-sm">{r.text}</div>
            <div className="text-xs text-slate-500">
              {r.listings?.title} · {r.client_phone} · {formatDate(r.created_at)}
            </div>
          </div>
          <AdminReviewActions id={r.id} hidden={r.is_hidden} />
        </div>
      ))}
    </div>
  );
}