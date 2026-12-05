import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { categoryTitle } from '@/lib/categories';
import { cityTitle } from '@/lib/cities';
import { formatPrice } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AccountHome() {
  const user = await requireUser();
  const sb = createClient();
  const [{ data: listings }, { data: bookings }, { data: reviews }] = await Promise.all([
    sb.from('listings').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    sb.from('bookings').select('*, listings!inner(user_id)').eq('listings.user_id', user.id),
    sb.from('reviews').select('rating,listings!inner(user_id)').eq('listings.user_id', user.id).eq('is_hidden', false),
  ]);

  const monthAgo = Date.now() - 30 * 24 * 3600 * 1000;
  const bookingsThisMonth = (bookings ?? []).filter(b => new Date(b.created_at).getTime() >= monthAgo).length;
  const avgRating = reviews?.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(2) : '—';
  const activeCount = (listings ?? []).filter(l => l.status === 'active').length;

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card p-4"><div className="text-sm text-slate-500">Активных карточек</div><div className="text-2xl font-bold">{activeCount}</div></div>
        <div className="card p-4"><div className="text-sm text-slate-500">Заявок за 30 дней</div><div className="text-2xl font-bold">{bookingsThisMonth}</div></div>
        <div className="card p-4"><div className="text-sm text-slate-500">Средний рейтинг</div><div className="text-2xl font-bold">★ {avgRating}</div></div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">Мои карточки</h2>
        <Link href="/account/listings/new" className="btn-primary">+ Новая карточка</Link>
      </div>
      <div className="card divide-y">
        {(listings ?? []).map(l => (
          <div key={l.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{l.title}</div>
              <div className="text-sm text-slate-500">
                {categoryTitle(l.category)} · {cityTitle(l.city)} · {formatPrice(l.price_per_day)}/сутки
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded ${l.status === 'active' ? 'bg-green-100 text-green-700' : l.status === 'archived' ? 'bg-slate-100 text-slate-600' : 'bg-amber-100 text-amber-700'}`}>
                {l.status}
              </span>
              <Link href={`/account/listings/${l.id}`} className="btn-secondary">Изменить</Link>
            </div>
          </div>
        ))}
        {(listings ?? []).length === 0 && <div className="p-6 text-center text-slate-500">Пока нет карточек.</div>}
      </div>
    </div>
  );
}