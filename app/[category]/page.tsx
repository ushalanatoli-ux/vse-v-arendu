import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Box, ArrowLeft, Inbox } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import { CATEGORIES, isCategory, categoryTitle, getSubcategories } from '@/lib/categories';
import { cityTitle, isCity } from '@/lib/cities';
import ListingCard from '@/components/ListingCard';
import ListingFilters from '@/components/ListingFilters';
import { SubcategoryIcon } from '@/components/icons';
import type { ListingWithMedia, City } from '@/types/db';

export const revalidate = 300;

interface Props {
  params: { category: string };
  searchParams: Record<string, string | undefined>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  if (!isCategory(params.category)) return {};
  const c = CATEGORIES.find(x => x.key === params.category)!;
  const sub = searchParams.subcategory;
  if (sub && sub !== 'all')
    return {
      title: `${sub} — аренда в Беларуси`,
      description: `Аренда: ${sub}. Оплата при получении.`,
      alternates: { canonical: `/${c.key}?subcategory=${encodeURIComponent(sub)}` },
    };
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
  if (sp.subcategory && sp.subcategory !== 'all') q = q.eq('subcategory', sp.subcategory);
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
  return ((data ?? []) as ListingWithMedia[]).map(l => ({
    ...l,
    avg_rating: ratings[l.id]?.avg_rating,
    reviews_count: ratings[l.id]?.reviews_count,
  }));
}

export default async function CategoryPage({ params, searchParams }: Props) {
  if (!isCategory(params.category)) notFound();
  const subcats = getSubcategories(params.category);
  const activeSubcat = searchParams.subcategory;
  const catTitle = categoryTitle(params.category);

  if (!activeSubcat) {
    return (
      <div className="container-x py-10">
        <div className="mb-8 animate-fade-in">
          <div className="text-sm text-slate-400 mb-2 flex items-center gap-1.5">
            <Link href="/" className="hover:text-brand transition">Главная</Link>
            <span>/</span>
            <span className="text-slate-700 font-medium">{catTitle}</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900">{catTitle}</h1>
          <p className="text-slate-500 mt-2">Выберите нужный раздел, чтобы посмотреть объявления</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          <Link
            href={`/${params.category}?subcategory=all`}
            className="group flex flex-col bg-white border border-slate-200/80 hover:border-brand hover:shadow-card rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 text-center"
          >
            <div className="w-full aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 group-hover:from-brand-50 group-hover:to-brand-100 rounded-xl mb-3 flex items-center justify-center transition-colors">
              <Box className="w-10 h-10 text-slate-400 group-hover:text-brand transition-colors" strokeWidth={1.5} />
            </div>
            <span className="text-sm font-semibold text-slate-800 group-hover:text-brand leading-tight">
              Все {catTitle.toLowerCase()}
            </span>
          </Link>

          {subcats.map(sub => (
            <Link
              key={sub}
              href={`/${params.category}?subcategory=${encodeURIComponent(sub)}`}
              className="group flex flex-col bg-white border border-slate-200/80 hover:border-brand hover:shadow-card rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 text-center"
            >
              <div className="w-full aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 group-hover:from-brand-50 group-hover:to-brand-100 rounded-xl mb-3 flex items-center justify-center transition-colors">
                <SubcategoryIcon name={sub} className="w-10 h-10 text-slate-400 group-hover:text-brand transition-colors" />
              </div>
              <span className="text-sm font-semibold text-slate-800 group-hover:text-brand leading-tight line-clamp-3">
                {sub}
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const listings = await fetchListings(params.category, searchParams);
  const activeCity = searchParams.city && isCity(searchParams.city) ? (searchParams.city as City) : null;
  const displayTitle = activeSubcat === 'all' ? `Все ${catTitle.toLowerCase()}` : activeSubcat;

  return (
    <div className="container-x py-8">
      <div className="text-sm text-slate-400 mb-4 flex items-center gap-1.5 flex-wrap">
        <Link href="/" className="hover:text-brand transition">Главная</Link>
        <span>/</span>
        <Link href={`/${params.category}`} className="hover:text-brand transition">{catTitle}</Link>
        <span>/</span>
        <span className="text-slate-800 font-medium">{displayTitle}</span>
      </div>

      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            {displayTitle} <span className="text-slate-400 font-normal">{activeCity ? `в ${cityTitle(activeCity)}` : 'в Беларуси'}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Найдено {listings.length} объявлений</p>
        </div>
        <Link href={`/${params.category}`} className="btn-secondary hidden sm:inline-flex text-sm">
          <ArrowLeft className="w-4 h-4" /> К разделам
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full">
          {listings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500">
              <Inbox className="w-12 h-12 mx-auto mb-3 text-slate-300" strokeWidth={1.5} />
              <p>По выбранным фильтрам ничего не найдено.</p>
              <Link
                href={`/${params.category}?subcategory=${encodeURIComponent(activeSubcat)}`}
                className="text-brand hover:underline mt-2 inline-block font-medium"
              >
                Сбросить фильтры
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
        <aside className="w-full lg:w-72 shrink-0">
          <ListingFilters category={params.category} />
        </aside>
      </div>
    </div>
  );
}