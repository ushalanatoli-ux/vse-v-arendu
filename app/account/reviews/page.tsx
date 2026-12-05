import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AccountReviewsPage() {
  const user = await requireUser();
  const sb = createClient();
  const { data: reviews } = await sb
    .from('reviews')
    .select('*, listings!inner(title,user_id), bookings(status)')
    .eq('listings.user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Отзывы о моих карточках</h2>
      <div className="card divide-y">
        {(reviews ?? []).map((r: any) => (
          <div key={r.id} className="p-3">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-brand">{'★'.repeat(r.rating)}</div>
                <div className="text-sm">{r.text || <i>без текста</i>}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {r.listings?.title} · {r.client_phone} · {formatDate(r.created_at)}
                  {r.is_hidden && <span className="ml-2 text-red-600">(скрыт модератором)</span>}
                </div>
              </div>
            </div>
          </div>
        ))}
        {(reviews ?? []).length === 0 && (
          <div className="p-6 text-center text-slate-500">Пока нет отзывов.</div>
        )}
      </div>
    </div>
  );
}