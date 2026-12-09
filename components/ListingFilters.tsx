'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { CITIES } from '@/lib/cities';
import { getSubcategories } from '@/lib/categories';
import type { Category } from '@/types/db';

export default function ListingFilters({ category }: { category: Category }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const subcats = getSubcategories(category);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(pathname + '?' + next.toString());
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 space-y-6 sticky top-24 animate-fade-in">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-brand" strokeWidth={2.2} /> Фильтры
        </h3>
      </div>

      <div>
        <label className="label">Вид</label>
        <select
          className="input"
          value={params.get('subcategory') ?? ''}
          onChange={e => update('subcategory', e.target.value)}
        >
          <option value="">Все виды</option>
          {subcats.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Город</label>
        <select
          className="input"
          value={params.get('city') ?? ''}
          onChange={e => update('city', e.target.value)}
        >
          <option value="">Все города</option>
          {CITIES.map(c => <option key={c.key} value={c.key}>{c.title}</option>)}
        </select>
      </div>

      <div>
        <label className="label">Цена за сутки (BYN)</label>
        <div className="flex gap-2">
          <input
            className="input"
            type="number"
            placeholder="От"
            defaultValue={params.get('min') ?? ''}
            onBlur={e => update('min', e.target.value)}
          />
          <input
            className="input"
            type="number"
            placeholder="До"
            defaultValue={params.get('max') ?? ''}
            onBlur={e => update('max', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label">Доставка</label>
        <select
          className="input"
          value={params.get('delivery') ?? ''}
          onChange={e => update('delivery', e.target.value)}
        >
          <option value="">Неважно</option>
          <option value="yes">Есть доставка</option>
          <option value="no">Только самовывоз</option>
        </select>
      </div>

      <button
        type="button"
        className="btn-secondary w-full"
        onClick={() => router.push(pathname)}
      >
        <X className="w-4 h-4" /> Сбросить фильтры
      </button>
    </div>
  );
}