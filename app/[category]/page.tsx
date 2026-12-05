import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { createPublicClient } from '@/lib/supabase/public';
import { CATEGORIES, isCategory, categoryTitle, getSubcategories } from '@/lib/categories';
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
  let q = sb.from('listings').select('*, listing_media(*)').eq('category', category).eq('status', 'active');

  if (sp.city && isCity(sp.city)) q = q.eq('city', sp.city);
  if (sp.subcategory) q = q.eq('subcategory', sp.subcategory);
  if (sp.min) q = q.gte('price_per_day', Number(sp.min));
  if (sp.max) q = q.lte('price_per_day', Number(sp.max));
  if (sp.delivery === 'yes') q = q.eq('delivery_available', true);
  if (sp.delivery === 'no') q = q.eq('delivery_available', false);
  q = q.order('created_at', { ascending: false }).limit(60);

  const { data } = await q;
  const ids = (data ?? []).map(l => l.id);
  let ratings: Record<string, any> = {};
  if (ids.length) {
    const { data: rs } = await sb.from('listing_ratings').select('*').in('listing_id', ids);
    ratings = Object.fromEntries((rs ?? []).map((r: any) => [r.listing_id, r]));
  }

  return ((data ?? []) as ListingWithMedia[]).map(l => ({ ...l, avg_rating: ratings[l.id]?.avg_rating, reviews_count: ratings[l.id]?.reviews_count }));
}

export default async function CategoryPage({ params, searchParams }: Props) {
  if (!isCategory(params.category)) notFound();
  const listings = await fetchListings(params.category, searchParams);
  const activeCity = searchParams.city && isCity(searchParams.city) ? (searchParams.city as City) : null;
  const subcats = getSubcategories(params.category);
  const catTitle = categoryTitle(params.category);

  return (
    <div className="container-x py-8">
      {/* Заголовок и хлебные крошки */}
      <div className="mb-6">
        <div className="text-sm text-slate-400 mb-2">
          <Link href="/" className="hover:text-brand">Главная</Link> / {catTitle}
        </div>
        <h1 className="text-3xl font-black text-slate-800">
          {catTitle} {activeCity ? `в ${cityTitle(activeCity)}` : 'в Беларуси'}
        </h1>
      </div>

           {/* Плитка подкатегорий (как на Onliner) */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-slate-800 mb-5">Разделы</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3">
          {subcats.map(sub => (
            <Link 
              key={sub} 
              href={`/${params.category}?subcategory=${encodeURIComponent(sub)}`}
              className="group flex flex-col bg-white border border-slate-200 hover:border-brand hover:shadow-md rounded-xl p-3 transition h-full"
            >
              {/* Блок заглушки вместо фото */}
              <div className="w-full aspect-[4/3] bg-slate-50 rounded-lg mb-3 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-200">
                🛠️
              </div>
              <span className="text-xs text-center text-slate-700 font-medium group-hover:text-brand leading-tight">
                {sub}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Левая колонка: Каталог */}
        <div className="flex-1 w-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Объявления {activeCity ? `в ${cityTitle(activeCity)}` : ''} 
              <span className="text-slate-400 text-base font-normal ml-2">({listings.length})</span>
            </h2>
          </div>

          {listings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
              <div className="text-4xl mb-3">📭</div>
              <p>По выбранным фильтрам ничего не найдено.</p>
              <Link href={`/${params.category}`} className="text-brand hover:underline mt-2 inline-block">Сбросить фильтры</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>

        {/* Правая колонка: Фильтры */}
        <aside className="w-full lg:w-72 shrink-0">
          <ListingFilters category={params.category} />
        </aside>
      </div>
    </div>
  );
}