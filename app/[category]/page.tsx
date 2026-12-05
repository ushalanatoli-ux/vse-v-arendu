import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createPublicClient } from '@/lib/supabase/public';
import { CATEGORIES, isCategory, categoryTitle } from '@/lib/categories';
import { cityTitle, isCity } from '@/lib/cities';
import ListingCard from '@/components/ListingCard';
import ListingFilters from '@/components/ListingFilters';
import type { ListingWithMedia, City } from '@/types/db';

export const revalidate = 300;

interface Props {
  params: { category: string };
  searchParams: Record<string, string | undefined>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isCategory(params.category)) return {};
  const c = CATEGORIES.find(x => x.key === params.category)!;
  return {
    title: `${c.title} — аренда в Беларуси`,
    description: c.description,
    alternates: { canonical: `/${c.key}` },
  };
}

async function fetchListings(category: string, sp: Record<string, string | undefined>) {
  const sb = createPublicClient();
  let q = sb
    .from('listings')
    .select('*, listing_media(*)')
    .eq('category', category)
    .eq('status', 'active');

  if (sp.city && isCity(sp.city)) q = q.eq('city', sp.city);
  if (sp.min) q = q.gte('price_per_day', Number(sp.min));
  if (sp.max) q = q.lte('price_per_day', Number(sp.max));
  if (sp.delivery === 'yes') q = q.eq('delivery_available', true);
  if (sp.delivery === 'no') q = q.eq('delivery_available', false);
  q = q.order('created_at', { ascending: false }).limit(60);

  const { data } = await q;

  const ids = (data ?? []).map(l => l.id);
  let ratings: Record<string, { avg_rating: number; reviews_count: number }> = {};
  if (ids.length) {
    const { data: rs } = await sb
      .from('listing_ratings')
      .select('*')
      .in('listing_id', ids);
    ratings = Object.fromEntries((rs ?? []).map((r: any) => [r.listing_id, r]));
  }

  return ((data ?? []) as ListingWithMedia[]).map(l => ({
    ...l,
    avg_rating: ratings[l.id]?.avg_rating,
    reviews_count: ratings[l.id]?.reviews_count,
  }));
}

export default async function CategoryPage({ params, searchParams }: Props) {
  if (!isCategory(params.category)) notFound();
  const listings = await fetchListings(params.category, searchParams);
  const activeCity =
    searchParams.city && isCity(searchParams.city) ? (searchParams.city as City) : null;

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-bold mb-2">
        {categoryTitle(params.category)}
        {activeCity ? ` — ${cityTitle(activeCity)}` : ''}
      </h1>
      <p className="text-slate-600 mb-6">
        Аренда {categoryTitle(params.category).toLowerCase()} в Беларуси. Оплата при получении.
      </p>

      <ListingFilters />

      {listings.length === 0 ? (
        <div className="card p-8 text-center text-slate-500">
          Ничего не найдено. Попробуйте изменить фильтры.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(l => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
}