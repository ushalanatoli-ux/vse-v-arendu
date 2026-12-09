'use client';
import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface Photo {
  id: string;
  url: string;
}

export default function ProductGallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [active, setActive] = useState(0);

  if (!photos.length) {
    return (
      <div className="aspect-[4/3] bg-slate-100 rounded-2xl flex items-center justify-center text-slate-300">
        <ImageIcon className="w-16 h-16" strokeWidth={1.5} />
      </div>
    );
  }

  const current = photos[Math.min(active, photos.length - 1)];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] bg-slate-100 rounded-2xl overflow-hidden">
        <img
          src={current.url}
          alt={title}
          className="w-full h-full object-cover"
        />
        {photos.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-sm">
            {active + 1} / {photos.length}
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                i === active
                  ? 'border-brand shadow-md'
                  : 'border-transparent hover:border-slate-300 opacity-80 hover:opacity-100'
              }`}
              aria-label={`Фото ${i + 1}`}
            >
              <img src={p.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}