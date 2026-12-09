import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Star, Phone, Mail, Truck, ShieldCheck, Package, Calendar } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import { categoryTitle, isCategory } from '@/lib/categories';
import { cityTitle } from '@/lib/cities';
import { formatPrice, formatDate } from '@/lib/utils';
import BookingForm from '@/components/BookingForm';
import JsonLd from '@/components/JsonLd';
import ListingCard from '@/components/ListingCard';
import ProductGallery from '@/components/ProductGallery';
import type { ListingWithMedia } from '@/types/db';

export const revalidate = 300;

async function getData(category: string, slug: string) {
  const sb = createPublicClient();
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
    otherListings: (otherListings ?? []) as ListingWithMedia[],
  };
}

export async function generateMetadata({ params }: { params: { category: string; slug: string } }): Promise<Metadata> {
  if (!isCategory(params.category)) return {};
  const data = await getData(params.category, params.slug);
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

export default async function SlugPage({ params }: { params: { category: string; slug: string } }) {
  if (!isCategory(params.category)) notFound();
  const data = await getData(params.category, params.slug);
  if (!data) notFound();

  const { listing, reviews, avg, otherListings } = data;
  const photos = listing.listing_media.filter(m => m.type === 'photo');
  const video = listing.listing_media.find(m => m.type === 'video');
  const landlord = listing.users || { name: 'Арендодатель', phone: 'Телефон скрыт', email: '' };
  const landlordName = landlord.name || 'ИП / Частное лицо';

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
    ...(avg ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg, reviewCount: reviews.length } } : {}),
  };

  return (
    <div className="container-x py-8">
      <JsonLd data={jsonLd} />

      <nav className="text-sm text-slate-400 mb-4 flex items-center gap-1.5 flex-wrap">
        <Link href="/" className="hover:text-brand transition">Главная</Link>
        <span>/</span>
        <Link href={`/${listing.category}`} className="hover:text-brand transition">{categoryTitle(listing.category)}</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium truncate max-w-[300px]">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="animate-fade-in">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2 leading-tight">
              {listing.title}
            </h1>
            <div className="flex items-center gap-3 text-sm text-slate-600 flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                {cityTitle(listing.city)}
              </span>
              <span className="text-slate-300">·</span>
              <span>{categoryTitle(listing.category)}</span>
              {avg && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="flex items-center gap-1 text-amber-600 font-semibold">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" strokeWidth={0} />
                    {avg}
                    <span className="text-slate-500 font-normal">({reviews.length})</span>
                  </span>
                </>
              )}
            </div>
          </div>

          <ProductGallery photos={photos.map(p => ({ id: p.id, url: p.url }))} title={listing.title} />

          {video && (
            <video controls src={video.url} className="w-full rounded-2xl shadow-sm" />
          )}

          <section className="card p-5 sm:p-6">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-brand" /> Описание
            </h2>
            <p className="whitespace-pre-line text-slate-700 leading-relaxed">{listing.description}</p>
          </section>

          {listing.kit && (
            <section className="card p-5 sm:p-6">
              <h2 className="text-xl font-bold mb-3">Комплектация</h2>
              <p className="whitespace-pre-line text-slate-700 leading-relaxed">{listing.kit}</p>
            </section>
          )}

          {listing.delivery_info && (
            <section className="card p-5 sm:p-6">
              <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-brand" /> Доставка
              </h2>
              <p className="text-slate-700 leading-relaxed">{listing.delivery_info}</p>
            </section>
          )}

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" /> Отзывы
                <span className="text-slate-400 font-normal">({reviews.length})</span>
              </h2>
            </div>

            {reviews.length === 0 ? (
              <div className="card p-8 text-center text-slate-500">
                <p>Отзывов пока нет. Будьте первым!</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {reviews.map(r => (
                  <li key={r.id} className="card p-4">
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                          strokeWidth={i <= r.rating ? 0 : 1.5}
                        />
                      ))}
                    </div>
                    {r.text && <div className="text-sm text-slate-700 leading-relaxed">{r.text}</div>}
                    <div className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3" /> {formatDate(r.created_at)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start space-y-4">
          <div className="card p-5">
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {formatPrice(listing.price_per_day)}
              </span>
              <span className="text-sm text-slate-500 font-normal">/ сутки</span>
            </div>

            <div className="space-y-1.5 mt-3 pt-3 border-t border-slate-100 text-sm">
              {listing.price_week && (
                <div className="flex justify-between">
                  <span className="text-slate-500">За неделю</span>
                  <span className="font-semibold">{formatPrice(listing.price_week)}</span>
                </div>
              )}
              {listing.price_month && (
                <div className="flex justify-between">
                  <span className="text-slate-500">За месяц</span>
                  <span className="font-semibold">{formatPrice(listing.price_month)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Залог</span>
                <span className="font-semibold">
                  {listing.deposit ? formatPrice(listing.deposit) : 'Без залога'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Доставка</span>
                <span className={`badge ${listing.delivery_available ? 'badge-brand' : 'badge-slate'}`}>
                  {listing.delivery_available ? 'Есть' : 'Нет'}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 rounded-lg p-2.5">
              <ShieldCheck className="w-4 h-4 text-brand" />
              Оплата при получении
            </div>
          </div>

          <BookingForm listingId={listing.id} />

          <div className="card p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
              Арендодатель
            </h3>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 bg-gradient-to-br from-brand-100 to-brand-200 text-brand-800 rounded-full flex items-center justify-center font-bold text-lg">
                {landlordName[0]?.toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-slate-900">{landlordName}</div>
                <div className="text-xs text-slate-500">На сайте с 2024</div>
              </div>
            </div>
            <div className="space-y-2">
              <a
                href={`tel:${landlord.phone}`}
                className="flex items-center justify-between gap-2 text-sm bg-slate-50 hover:bg-brand-50 px-3 py-2.5 rounded-lg transition-colors group"
              >
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Телефон
                </span>
                <span className="font-semibold text-slate-900 group-hover:text-brand transition-colors">
                  {landlord.phone}
                </span>
              </a>
              {landlord.email && (
                <a
                  href={`mailto:${landlord.email}`}
                  className="flex items-center justify-between gap-2 text-sm bg-slate-50 hover:bg-brand-50 px-3 py-2.5 rounded-lg transition-colors group"
                >
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </span>
                  <span className="font-semibold text-slate-900 group-hover:text-brand transition-colors">
                    Написать
                  </span>
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>

      {otherListings.length > 0 && (
        <div className="mt-16 pt-10 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <h2 className="text-2xl font-bold text-slate-900">Другие предложения арендодателя</h2>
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