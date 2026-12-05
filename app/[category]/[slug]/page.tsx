import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { createPublicClient } from '@/lib/supabase/public';
import { categoryTitle, isCategory } from '@/lib/categories';
import { cityTitle, isCity } from '@/lib/cities';
import { formatPrice, formatDate } from '@/lib/utils';
import BookingForm from '@/components/BookingForm';
import JsonLd from '@/components/JsonLd';
import ListingCard from '@/components/ListingCard';
import type { ListingWithMedia } from '@/types/db';

export const revalidate = 300;

async function getListing(category: string, slug: string) {
  const sb = createPublicClient();
  const { data: listing } = await sb
    .from('listings')
    .select('*, listing_media(*)')
    .eq('category', category)
    .eq('slug', slug)
    .eq('status', 'active')
    .maybeSingle();

  if (!listing) return null;

  const { data: reviews } = await sb
    .from('reviews')
    .select('id,rating,text,created_at,booking_id')
    .eq('listing_id', listing.id)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false });

  const avg =
    reviews && reviews.length
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(2)
      : null;

  return { listing: listing as ListingWithMedia, reviews: reviews ?? [], avg };
}

async function getCityListings(category: string, city: string) {
  const sb = createPublicClient();
  const { data } = await sb
    .from('listings')
    .select('*, listing_media(*)')
    .eq('category', category)
    .eq('city', city)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(60);
  return (data ?? []) as ListingWithMedia[];
}

export async function generateMetadata({
  params,
}: {
  params: { category: string; slug: string };
}): Promise<Metadata> {
  if (!isCategory(params.category)) return {};

  if (isCity(params.slug)) {
    return {
      title: `Аренда ${categoryTitle(params.category).toLowerCase()} — ${cityTitle(params.slug)}`,
      description: `Аренда ${categoryTitle(params.category).toLowerCase()} в ${cityTitle(params.slug)}. Оплата при получении.`,
      alternates: { canonical: `/${params.category}/${params.slug}` },
    };
  }

  const data = await getListing(params.category, params.slug);
  if (!data) return {};
  const { listing } = data;
  const title = `${listing.title} — аренда в ${cityTitle(listing.city)}`;
  return {
    title,
    description: listing.description.slice(0, 160),
    alternates: { canonical: `/${listing.category}/${listing.slug}` },
    openGraph: {
      title,
      description: listing.description.slice(0, 160),
      images: listing.listing_media?.[0]?.url,
    },
  };
}

export default async function SlugPage({
  params,
}: {
  params: { category: string; slug: string };
}) {
  if (!isCategory(params.category)) notFound();

  // ----- Городская страница -----
  if (isCity(params.slug)) {
    const listings = await getCityListings(params.category, params.slug);
    return (
      <div className="container-x py-8">
        <h1 className="text-3xl font-bold mb-2">
          Аренда {categoryTitle(params.category).toLowerCase()} — {cityTitle(params.slug)}
        </h1>
        <p className="text-slate-600 mb-6">Каталог активных объявлений. Оплата при получении.</p>
        {listings.length === 0 ? (
          <div className="card p-8 text-center text-slate-500">
            Пока нет объявлений в этом городе.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map(l => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ----- Карточка товара -----
  const data = await getListing(params.category, params.slug);
  if (!data) notFound();
  const { listing, reviews, avg } = data;
  const photos = listing.listing_media.filter(m => m.type === 'photo');
  const video = listing.listing_media.find(m => m.type === 'video');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: listing.description,
    image: photos.map(p => p.url),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BYN',
      price: listing.price_per_day,
      availability: 'https://schema.org/InStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/${listing.category}/${listing.slug}`,
    },
    ...(avg
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: avg,
            reviewCount: reviews.length,
          },
        }
      : {}),
  };

  return (
    <div className="container-x py-8">
      <JsonLd data={jsonLd} />
      <nav className="text-sm text-slate-500 mb-4">
        <Link href="/">Главная</Link> /{' '}
        <Link href={`/${listing.category}`}>{categoryTitle(listing.category)}</Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold mb-2">{listing.title}</h1>
          <div className="text-slate-600 mb-4">
            {cityTitle(listing.city)} · {categoryTitle(listing.category)}
            {avg && <> · ★ {avg} ({reviews.length})</>}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6">
            {photos.map(p => (
              <img
                key={p.id}
                src={p.url}
                alt={listing.title}
                className="w-full aspect-square object-cover rounded-lg"
              />
            ))}
          </div>

          {video && <video controls src={video.url} className="w-full rounded-lg mb-6" />}

          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Описание</h2>
            <p className="whitespace-pre-line">{listing.description}</p>
          </section>

          {listing.kit && (
            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Комплектация</h2>
              <p className="whitespace-pre-line">{listing.kit}</p>
            </section>
          )}

          {listing.delivery_info && (
            <section className="mb-6">
              <h2 className="text-xl font-semibold mb-2">Доставка</h2>
              <p>{listing.delivery_info}</p>
            </section>
          )}

          <section>
            <h2 className="text-xl font-semibold mb-3">Отзывы ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-slate-500">Отзывов пока нет.</p>
            ) : (
              <ul className="space-y-3">
                {reviews.map(r => (
                  <li key={r.id} className="card p-3">
                    <div className="text-brand font-bold">{'★'.repeat(r.rating)}</div>
                    <div className="text-sm">{r.text}</div>
                    <div className="text-xs text-slate-400 mt-1">{formatDate(r.created_at)}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside>
          <div className="card p-4 mb-4">
            <div className="text-2xl font-bold text-brand mb-1">
              {formatPrice(listing.price_per_day)}
              <span className="text-base font-normal text-slate-500"> / сутки</span>
            </div>
            {listing.price_week && (
              <div className="text-sm">Неделя: {formatPrice(listing.price_week)}</div>
            )}
            {listing.price_month && (
              <div className="text-sm">Месяц: {formatPrice(listing.price_month)}</div>
            )}
            <div className="text-sm mt-1">
              Залог: {listing.deposit ? formatPrice(listing.deposit) : 'без залога'}
            </div>
            <div className="text-sm mt-1">
              Доставка: {listing.delivery_available ? 'есть' : 'нет'}
            </div>
          </div>
          <BookingForm listingId={listing.id} />
        </aside>
      </div>
    </div>
  );
}