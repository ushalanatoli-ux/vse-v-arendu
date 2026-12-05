import { supabaseAdmin } from '@/lib/supabase/admin';
import { categoryTitle } from '@/lib/categories';
import { cityTitle } from '@/lib/cities';
import AdminListingActions from './AdminListingActions';
import { LISTING_STATUS_LABELS } from '@/lib/statuses';
import type { ListingStatus } from '@/types/db';

export const dynamic = 'force-dynamic';

export default async function AdminListings() {
  const { data } = await supabaseAdmin
    .from('listings')
    .select('*, listing_media(id), users(email)')
    .order('created_at', { ascending: false });

  return (
    <div className="card divide-y">
      {(data ?? []).map((l: any) => (
        <div key={l.id} className="p-3 flex justify-between items-center">
          <div>
            <div className="font-medium">{l.title}</div>
            <div className="text-sm text-slate-500">
              {categoryTitle(l.category)} · {cityTitle(l.city)} · {l.listing_media?.length ?? 0} фото ·{' '}
              {l.users?.email ?? '—'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded bg-slate-100">
              {LISTING_STATUS_LABELS[l.status as ListingStatus]}
            </span>
            <AdminListingActions id={l.id} current={l.status} />
          </div>
        </div>
      ))}
      {(data ?? []).length === 0 && (
        <div className="p-6 text-center text-slate-500">Нет карточек.</div>
      )}
    </div>
  );
}
