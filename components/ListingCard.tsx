import Link from 'next/link';
import type { ListingWithMedia } from '@/types/db';
import { cityTitle } from '@/lib/cities';
import { formatPrice } from '@/lib/utils';

export default function ListingCard({ listing }: { listing: ListingWithMedia }) {
  const photo = listing.listing_media?.find(m => m.type === 'photo');
  return (
    <Link href={`/${listing.category}/${listing.slug}`} className="card overflow-hidden hover:shadow-md block">
      <div className="aspect-video bg-slate-100 flex items-center justify-center">
        {photo ? (
          <img src={photo.url} alt={listing.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-slate-400 text-sm">Нет фото</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold mb-1 line-clamp-2">{listing.title}</h3>
        <div className="text-sm text-slate-500 mb-2">{cityTitle(listing.city)}</div>
        <div className="flex items-center justify-between">
          <span className="font-bold text-brand">{formatPrice(listing.price_per_day)} / сутки</span>
          {listing.avg_rating ? <span className="text-sm">★ {listing.avg_rating}</span> : null}
        </div>
      </div>
    </Link>
  );
}