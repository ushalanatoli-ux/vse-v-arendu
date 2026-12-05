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

async function getData(category: string, slug: string) {
  const sb = createPublicClient();

  // 1. Получаем карточку + данные арендодателя + отзывы
  const { data: listing } = await sb
    .from('listings')
    .select('*, listing_media(*), users(name, phone, email)')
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

  // 2. Получаем другие карточки этого же арендодателя (максимум 4 штуки)
  const { data: otherListings } = await sb
    .from('listings')
    .select('*, listing_media(*)')
    .eq('user_id', listing.user_id)
    .eq('status', 'active')
    .neq('id', listing.id)
    .limit(4);

  const avg = reviews && reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(2)
    : null;

  return { 
    listing: listing as ListingWithMedia & { users?: { name: string; phone: string; email: string } }, 
    reviews: reviews ?? [], 
    avg,
    otherListings: (otherListings ?? []) as ListingWithMedia[]
  };
}

// ... (generateMetadata оставляем без изменений, он использует getListing)
export async function generateMetadata({ params }: { params: { category: string; slug: string } }): Promise<Metadata> {
  if (!isCategory(params.category)) return {};
  const data = await getData(params.category, params.slug);
  if (!data) return {};
  const { listing } = data;
  const title = `${listing.title} — аренда в ${cityTitle(listing.city)}`;
  return {
    title, description: listing.description.slice(0, 160),
    alternates: { canonical: `/${listing.category}/${listing.slug}` },
    openGraph: { title, description: listing.description.slice(0, 160), images: listing.listing_media?.[0]?.url },
  };
}

export default async function SlugPage({ params }: { params: { category: string; slug: string } }) {
  if (!isCategory(params.category)) notFound();
  const data = await getData(params.category, params.slug);
  if (!data) notFound();
  
  const { listing, reviews, avg, otherListings } = data;
  const photos = listing.listing_media.filter(m => m.type === 'photo');
  const video = listing.listing_media.find(m => m.type === 'video');
  
  // Данные арендодателя
  const landlord = listing.users || { name: 'Арендодатель', phone: 'Телефон скрыт', email: '' };
  const landlordName = landlord.name || 'ИП / Частное лицо';

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: listing.title, description: listing.description, image: photos.map(p => p.url),
    offers: {
      '@type': 'Offer', priceCurrency: 'BYN', price: listing.price_per_day,
      availability: 'https://schema.org/InStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/${listing.category}/${listing.slug}`,
    },
    ...(avg ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg, reviewCount: reviews.length } } : {}),
  };

  return (
    <div className="container-x py-8">
      <JsonLd data={jsonLd} />
      
      <nav className="text-sm text-slate-500 mb-4">
        <Link href="/">Главная</Link> / <Link href={`/${listing.category}`}>{categoryTitle(listing.category)}</Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ЛЕВАЯ КОЛОНКА: Фото и описание */}
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold mb-2">{listing.title}</h1>
          <div className="text-slate-600 mb-4">
            {cityTitle(listing.city)} · {categoryTitle(listing.category)}
            {avg && <> · ★ {avg} ({reviews.length})</>}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6">
            {photos.map(p => <img key={p.id} src={p.url} alt={listing.title} className="w-full aspect-square object-cover rounded-lg" />)}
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
            {reviews.length === 0 ? <p className="text-slate-500">Отзывов пока нет.</p> : (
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

        {/* ПРАВАЯ КОЛОНКА: Цена, Бронирование и КОНТАКТЫ */}
        <aside>
          <div className="card p-4 mb-4">
            <div className="text-2xl font-bold text-brand mb-1">
              {formatPrice(listing.price_per_day)}
              <span className="text-base font-normal text-slate-500"> / сутки</span>
            </div>
            {listing.price_week && <div className="text-sm">Неделя: {formatPrice(listing.price_week)}</div>}
            {listing.price_month && <div className="text-sm">Месяц: {formatPrice(listing.price_month)}</div>}
            <div className="text-sm mt-1">Залог: {listing.deposit ? formatPrice(listing.deposit) : 'без залога'}</div>
            <div className="text-sm mt-1">Доставка: {listing.delivery_available ? 'есть' : 'нет'}</div>
          </div>

          <BookingForm listingId={listing.id} />

          {/* 🟢 БЛОК АРЕНДОДАТЕЛЯ */}
          <div className="mt-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Арендодатель</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-brand/10 text-brand rounded-full flex items-center justify-center font-bold text-lg">
                {landlordName[0].toUpperCase()}
              </div>
              <div>
                <div className="font-medium text-slate-800">{landlordName}</div>
                <div className="text-xs text-slate-500">На сайте с 2024</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm text-slate-600 bg-slate-50 p-2 rounded-lg flex justify-between">
                <span>Телефон:</span>
                <a href={`tel:${landlord.phone}`} className="font-medium text-slate-900 hover:text-brand">
                  {landlord.phone}
                </a>
              </div>
              {landlord.email && (
                <div className="text-sm text-slate-600 bg-slate-50 p-2 rounded-lg flex justify-between">
                  <span>Email:</span>
                  <a href={`mailto:${landlord.email}`} className="font-medium text-slate-900 hover:text-brand">
                    Написать
                  </a>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* 🟢 БЛОК ДРУГИХ УСЛУГ АРЕНДОДАТЕЛЯ (внизу) */}
      {otherListings.length > 0 && (
        <div className="mt-16 pt-10 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Другие предложения арендодателя</h2>
            <div className="text-sm text-slate-500">{landlordName}</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherListings.map(l => <ListingCard key={l.id} listing={l} />)}
          </div>
        </div>
      )}
    </div>
  );
}