import Link from 'next/link';
import { MapPin, Star, ArrowRight, Image as ImageIcon } from 'lucide-react';
import type { ListingWithMedia } from '@/types/db';
import { cityTitle } from '@/lib/cities';
import { formatPrice } from '@/lib/utils';

export default function ListingCard({ listing }: { listing: ListingWithMedia }) {
  const photo = listing.listing_media?.find(m => m.type === 'photo');

  return (
    <Link
      href={`/${listing.category}/${listing.slug}`}
      className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col h-full
                 transition-all duration-300 ease-out
                 hover:shadow-lift hover:border-slate-300 hover:-translate-y-0.5
                 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20"
    >
      <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
        {photo ? (
          <img
            src={photo.url}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <ImageIcon className="w-12 h-12" strokeWidth={1.5} />
          </div>
        )}

        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 shadow-sm flex items-center gap-1">
          <MapPin className="w-3 h-3" strokeWidth={2.2} />
          {cityTitle(listing.city)}
        </div>

        {listing.avg_rating ? (
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-amber-600 shadow-sm flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" strokeWidth={0} />
            {listing.avg_rating}
          </div>
        ) : null}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-slate-900 text-[15px] mb-1 line-clamp-2 leading-snug group-hover:text-brand transition-colors">
          {listing.title}
        </h3>
        <div className="text-xs text-slate-500 mb-4 line-clamp-1">
          {listing.subcategory || 'Инструмент'}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            <div className="text-xl font-bold text-slate-900 tracking-tight">
              {formatPrice(listing.price_per_day)}
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-0.5">
              за сутки
            </div>
          </div>
          <div className="text-brand opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
            <ArrowRight className="w-5 h-5" strokeWidth={2} />
          </div>
        </div>
      </div>
    </Link>
  );
}