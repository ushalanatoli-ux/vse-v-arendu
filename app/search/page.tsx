import type { Metadata } from 'next';
import Link from 'next/link';
import { createPublicClient } from '@/lib/supabase/public';
import ListingCard from '@/components/ListingCard';
import type { ListingWithMedia } from '@/types/db';

export const metadata: Metadata = {
  title: 'Поиск по каталогу — Аренда.by',
  description: 'Поиск инструмента, стройтехники и оборудования в Беларуси',
};

interface Props {
  searchParams: { q?: string };
}

async function searchListings(query: string) {
  const sb = createPublicClient();
  let q = sb
    .from('listings')
    .select('*, listing_media(*)')
    .eq('status', 'active');

  // Ищем по названию ИЛИ по описанию (ilike = без учета регистра)
  if (query) {
    q = q.or(`title.ilike.%${query}%,description.ilike.%${query}%`);
  }

  q = q.order('created_at', { ascending: false }).limit(60);

  const { data, error } = await q;
  if (error) {
    console.error('Search error:', error);
    return [];
  }

  // Подтягиваем рейтинги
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

export default async function SearchPage({ searchParams }: Props) {
  const query = searchParams.q?.trim() || '';
  const listings = query ? await searchListings(query) : [];

  return (
    <div className="container-x py-10">
      <div className="mb-8">
        <div className="text-sm text-slate-400 mb-2">
          <Link href="/" className="hover:text-brand">Главная</Link> / Поиск
        </div>
        <h1 className="text-3xl font-black text-slate-800">
          {query ? `Результаты поиска: «${query}»` : 'Введите поисковый запрос'}
        </h1>
        {query && (
          <p className="text-slate-500 mt-2 text-sm">
            Найдено объявлений: {listings.length}
          </p>
        )}
      </div>

      {!query ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
          <div className="text-4xl mb-3">🔍</div>
          <p>Введите название инструмента или техники в строку поиска выше.</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
          <div className="text-4xl mb-3">📭</div>
          <p>По запросу «{query}» ничего не найдено.</p>
          <p className="text-sm mt-2">Попробуйте изменить запрос или посмотреть <Link href="/" className="text-brand hover:underline">все категории</Link>.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(l => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}