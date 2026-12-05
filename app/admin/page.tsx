import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const [renters, listings, bookings, reviews] = await Promise.all([
    supabaseAdmin.from('users').select('*', { count: 'exact', head: true }).eq('role', 'renter'),
    supabaseAdmin.from('listings').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('bookings').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('reviews').select('*', { count: 'exact', head: true }),
  ]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="card p-4">
        <div className="text-sm text-slate-500">Арендодателей</div>
        <div className="text-2xl font-bold">{renters.count ?? 0}</div>
      </div>
      <div className="card p-4">
        <div className="text-sm text-slate-500">Карточек</div>
        <div className="text-2xl font-bold">{listings.count ?? 0}</div>
      </div>
      <div className="card p-4">
        <div className="text-sm text-slate-500">Заявок</div>
        <div className="text-2xl font-bold">{bookings.count ?? 0}</div>
      </div>
      <div className="card p-4">
        <div className="text-sm text-slate-500">Отзывов</div>
        <div className="text-2xl font-bold">{reviews.count ?? 0}</div>
      </div>
    </div>
  );
}