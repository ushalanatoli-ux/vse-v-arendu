import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { createPublicClient } from '@/lib/supabase/public';
import { CATEGORIES, isCategory, categoryTitle, getSubcategories, getSubcategoryIcon } from '@/lib/categories';
import { cityTitle, isCity } from '@/lib/cities';
import ListingCard from '@/components/ListingCard';
import ListingFilters from '@/components/ListingFilters';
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
  
  if (sub && sub !== 'all') {
    return {
      title: `${sub} — аренда в Беларуси`,
      description: `Аренда: ${sub}. Оплата при получении.`,
      alternates: { canonical: `/${c.key}?subcategory=${encodeURIComponent(sub)}` },
    };
  }
  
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

  return ((data ?? []) as ListingWithMedia[]).map(l => ({ ...l, avg_rating: ratings[l.id]?.avg_rating, reviews_count: ratings[l.id]?.reviews_count }));
}

export default async function CategoryPage({ params, searchParams }: Props) {
  if (!isCategory(params.category)) notFound();
  
  const subcats = getSubcategories(params.category);
  const activeSubcat = searchParams.subcategory;
  const catTitle = categoryTitle(params.category);

  // ==========================================
  // ВАРИАНТ 1: Сетка разделов (если не выбран подраздел)
  // ==========================================
  if (!activeSubcat) {
    return (
      <div className="container-x py-10">
        <div className="mb-8">
          <div className="text-sm text-slate-400 mb-2">
            <Link href="/" className="hover:text-brand">Главная</Link> / {catTitle}
          </div>
          <h1 className="text-4xl font-black text-slate-800">{catTitle}</h1>
          <p className="text-slate-500 mt-2">Выберите нужный раздел, чтобы посмотреть объявления</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {/* Кнопка "Все" */}
          <Link
            href={`/${params.category}?subcategory=all`}
            className="group flex flex-col bg-white border border-slate-200 hover:border-brand hover:shadow-md rounded-xl p-4 transition text-center"
          >
            <div className="w-full aspect-[4/3] bg-slate-50 rounded-lg mb-3 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">
              📦
            </div>
            <span className="text-sm font-semibold text-slate-800 group-hover:text-brand leading-tight">
              Все {catTitle.toLowerCase()}
            </span>
          </Link>

          {subcats.map(sub => (
            <Link
              key={sub}
              href={`/${params.category}?subcategory=${encodeURIComponent(sub)}`}
              className="group flex flex-col bg-white border border-slate-200 hover:border-brand hover:shadow-md rounded-xl p-4 transition text-center"
            >
              <div className="w-full aspect-[4/3] bg-slate-50 rounded-lg mb-3 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform">
                {getSubcategoryIcon(sub)}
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

  // ==========================================
  // ВАРИАНТ 2: Каталог карточек (когда подраздел выбран)
  // ==========================================
  const listings = await fetchListings(params.category, searchParams);
  const activeCity = searchParams.city && isCity(searchParams.city) ? (searchParams.city as City) : null;
  const displayTitle = activeSubcat === 'all' ? `Все ${catTitle.toLowerCase()}` : activeSubcat;

  return (
    <div className="container-x py-8">
      {/* Хлебные крошки */}
      <div className="text-sm text-slate-400 mb-4 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-brand">Главная</Link> / 
        <Link href={`/${params.category}`} className="hover:text-brand">{catTitle}</Link> / 
        <span className="text-slate-800 font-medium">{displayTitle}</span>
      </div>

      {/* Заголовок и кнопка "Назад" */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-800">
            {displayTitle} {activeCity ? `в ${cityTitle(activeCity)}` : 'в Беларуси'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">Найдено {listings.length} объявлений</p>
        </div>
        <Link href={`/${params.category}`} className="btn-secondary hidden sm:inline-flex text-sm">
          ← Вернуться к разделам
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Сетка карточек */}
        <div className="flex-1 w-full">
          {listings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
              <div className="text-4xl mb-3">📭</div>
              <p>По выбранным фильтрам ничего не найдено.</p>
              <Link 
                href={`/${params.category}?subcategory=${encodeURIComponent(activeSubcat)}`} 
                className="text-brand hover:underline mt-2 inline-block"
              >
                Сбросить фильтры
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>

        {/* Сайдбар с фильтрами */}
        <aside className="w-full lg:w-72 shrink-0 sticky top-4">
          <ListingFilters category={params.category} />
        </aside>
      </div>
    </div>
  );
}