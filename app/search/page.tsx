import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, Inbox } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import ListingCard from '@/components/ListingCard';
import type { ListingWithMedia } from '@/types/db';

export const metadata: Metadata = {
  title: 'Поиск по каталогу — Аренда.by',
  description: 'Поиск инструмента, стройтехники и оборудования',
};

async function searchListings(query: string) {
  const sb = createPublicClient();
  let q = sb.from('listings').select('*, listing_media(*)').eq('status', 'active');
  if (query) q = q.or(`title.ilike.%${query}%,description.ilike.%${query}%`);
  q = q.order('created_at', { ascending: false }).limit(60);
  const { data } = await q;
  const ids = (data ?? []).map(l => l.id);
  let ratings: Record<string, any> = {};
  if (ids.length) {
    const { data: rs } = await sb.from('listing_ratings').select('*').in('listing_id', ids);
    ratings = Object.fromEntries((rs ?? []).map((r: any) => [r.listing_id, r]));
  }
  return ((data ?? []) as ListingWithMedia[]).map(l => ({
    ...l,
    avg_rating: ratings[l.id]?.avg_rating,
    reviews_count: ratings[l.id]?.reviews_count,
  }));
}

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams.q?.trim() || '';
  const listings = query ? await searchListings(query) : [];

  return (
    <div className="container-x py-10">
      <div className="mb-8">
        <div className="text-sm text-slate-400 mb-2 flex items-center gap-1.5">
          <Link href="/" className="hover:text-brand transition">Главная</Link>
          <span>/</span>
          <span className="text-slate-700 font-medium">Поиск</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          {query ? (
            <>Результаты поиска: <span className="text-brand">«{query}»</span></>
          ) : (
            'Введите поисковый запрос'
          )}
        </h1>
        {query && (
          <p className="text-slate-500 mt-2 text-sm">
            Найдено объявлений: <span className="font-semibold text-slate-700">{listings.length}</span>
          </p>
        )}
      </div>

      {!query ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
          <Search className="w-12 h-12 mx-auto mb-3 text-slate-300" strokeWidth={1.5} />
          <p>Введите название инструмента или техники в строку поиска выше.</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
          <Inbox className="w-12 h-12 mx-auto mb-3 text-slate-300" strokeWidth={1.5} />
          <p>По запросу «{query}» ничего не найдено.</p>
          <p className="text-sm mt-2">
            Попробуйте изменить запрос или посмотреть{' '}
            <Link href="/" className="text-brand hover:underline font-medium">все категории</Link>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {listings.map(l => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}