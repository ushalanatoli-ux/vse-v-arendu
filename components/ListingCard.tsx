import Link from 'next/link';
import type { ListingWithMedia } from '@/types/db';
import { cityTitle } from '@/lib/cities';
import { formatPrice } from '@/lib/utils';

export default function ListingCard({ listing }: { listing: ListingWithMedia }) {
  const photo = listing.listing_media?.find(m => m.type === 'photo');
  return (
    <Link href={`/${listing.category}/${listing.slug}`} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition flex flex-col h-full">
      <div className="aspect-[4/3] bg-slate-50 flex items-center justify-center relative">
        {photo ? (
          <img src={photo.url} alt={listing.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-slate-400 text-sm">Нет фото</span>
        )}
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-medium text-slate-700">
          {cityTitle(listing.city)}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-slate-800 mb-1 line-clamp-2 leading-tight">{listing.title}</h3>
        <div className="text-xs text-slate-500 mb-3">{listing.subcategory || 'Инструмент'}</div>
        
        <div className="mt-auto flex items-end justify-between">
          <div>
            <div className="text-lg font-bold text-brand">{formatPrice(listing.price_per_day)}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">за сутки</div>
          </div>
          {listing.avg_rating ? (
            <div className="text-sm font-medium text-amber-500 flex items-center gap-1">
              ★ {listing.avg_rating}
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}