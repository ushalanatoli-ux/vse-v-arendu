'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save, Plus, AlertCircle } from 'lucide-react';
import PhotoUploader, { type MediaItem } from './PhotoUploader';
import { CATEGORIES, getSubcategories } from '@/lib/categories';
import { CITIES } from '@/lib/cities';
import type { Category } from '@/types/db';

interface Props {
  mode: 'create' | 'edit';
  listingId?: string;
  initial?: any;
  initialMedia?: MediaItem[];
}

export default function ListingForm({ mode, listingId, initial, initialMedia }: Props) {
  const router = useRouter();
  const [media, setMedia] = useState<MediaItem[]>(initialMedia ?? []);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [category, setCategory] = useState<Category>(initial?.category ?? 'instrument');
  const subcats = getSubcategories(category);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (media.filter(m => m.type === 'photo').length < 3) {
      setError('Нужно минимум 3 фото');
      return;
    }
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: fd.get('title'),
      category: category,
      subcategory: fd.get('subcategory'),
      city: fd.get('city'),
      price_per_day: Number(fd.get('price_per_day')),
      price_week: fd.get('price_week') ? Number(fd.get('price_week')) : null,
      price_month: fd.get('price_month') ? Number(fd.get('price_month')) : null,
      deposit: fd.get('deposit') ? Number(fd.get('deposit')) : null,
      description: fd.get('description'),
      kit: fd.get('kit') || '',
      delivery_info: fd.get('delivery_info') || '',
      delivery_available: fd.get('delivery_available') === 'on',
      status: fd.get('status') || 'active',
      media,
    };
    const url = mode === 'create' ? '/api/listings' : `/api/listings/${listingId}`;
    const method = mode === 'create' ? 'POST' : 'PUT';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || 'Ошибка сохранения');
      return;
    }
    router.push('/account');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Секция: Основное */}
      <section className="card p-5 sm:p-6 space-y-5">
        <header className="pb-3 border-b border-slate-100">
          <h2 className="font-display font-bold text-lg">Основное</h2>
          <p className="text-sm text-slate-500 mt-0.5">Название, категория и локация</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">Название *</label>
            <input name="title" required defaultValue={initial?.title} className="input input-lg" placeholder="Например, Перфоратор Bosch GBH 2-26" />
          </div>

          <div>
            <label className="label">Категория *</label>
            <select
              name="category"
              required
              value={category}
              onChange={e => setCategory(e.target.value as Category)}
              className="input"
            >
              {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.title}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Подкатегория (Вид) *</label>
            <select name="subcategory" required defaultValue={initial?.subcategory ?? ''} className="input">
              <option value="" disabled>Выберите вид...</option>
              {subcats.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Город *</label>
            <select name="city" required defaultValue={initial?.city ?? 'minsk'} className="input">
              {CITIES.map(c => <option key={c.key} value={c.key}>{c.title}</option>)}
            </select>
          </div>

          {mode === 'edit' && (
            <div>
              <label className="label">Статус</label>
              <select name="status" defaultValue={initial?.status ?? 'active'} className="input">
                <option value="active">Активна</option>
                <option value="hidden">Скрыта</option>
                <option value="archived">В архиве</option>
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Секция: Цены */}
      <section className="card p-5 sm:p-6 space-y-5">
        <header className="pb-3 border-b border-slate-100">
          <h2 className="font-display font-bold text-lg">Цены и залог</h2>
          <p className="text-sm text-slate-500 mt-0.5">Все цены в BYN</p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Сутки *</label>
            <input name="price_per_day" required type="number" step="0.01" defaultValue={initial?.price_per_day} className="input" />
          </div>
          <div>
            <label className="label">Неделя</label>
            <input name="price_week" type="number" step="0.01" defaultValue={initial?.price_week ?? ''} className="input" />
          </div>
          <div>
            <label className="label">Месяц</label>
            <input name="price_month" type="number" step="0.01" defaultValue={initial?.price_month ?? ''} className="input" />
          </div>
          <div>
            <label className="label">Залог</label>
            <input name="deposit" type="number" step="0.01" defaultValue={initial?.deposit ?? ''} className="input" />
            <p className="hint">0 = без залога</p>
          </div>
        </div>
      </section>

      {/* Секция: Описание */}
      <section className="card p-5 sm:p-6 space-y-5">
        <header className="pb-3 border-b border-slate-100">
          <h2 className="font-display font-bold text-lg">Описание</h2>
        </header>

        <div>
          <label className="label">Описание *</label>
          <textarea name="description" required rows={5} defaultValue={initial?.description} className="input" placeholder="Расскажите о состоянии, особенностях, условиях..." />
        </div>

        <div>
          <label className="label">Комплектация</label>
          <textarea name="kit" rows={3} defaultValue={initial?.kit ?? ''} className="input" placeholder="Что входит в комплект?" />
        </div>
      </section>

      {/* Секция: Доставка */}
      <section className="card p-5 sm:p-6 space-y-5">
        <header className="pb-3 border-b border-slate-100">
          <h2 className="font-display font-bold text-lg">Доставка</h2>
        </header>

        <div>
          <label className="label">Детали доставки</label>
          <input name="delivery_info" defaultValue={initial?.delivery_info ?? ''} className="input" placeholder="Например, по Минску — 20 BYN" />
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            name="delivery_available"
            defaultChecked={initial?.delivery_available}
            id="del"
            className="w-4 h-4 rounded border-slate-300 text-brand focus:ring-4 focus:ring-brand/10"
          />
          <span className="text-sm font-medium">Доставка доступна</span>
        </label>
      </section>

      {/* Секция: Фото */}
      <section className="card p-5 sm:p-6 space-y-4">
        <header className="pb-3 border-b border-slate-100">
          <h2 className="font-display font-bold text-lg">Фотографии</h2>
          <p className="text-sm text-slate-500 mt-0.5">3–10 фото. Первое фото — обложка</p>
        </header>
        <PhotoUploader initial={initialMedia} onChange={setMedia} />
      </section>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      <div className="sticky bottom-4 z-10">
        <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl shadow-lift p-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push('/account')}
            className="btn-secondary"
          >
            Отмена
          </button>
          <button className="btn-primary" disabled={saving}>
            {saving ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Сохранение...</>
            ) : mode === 'create' ? (
              <><Plus className="w-4 h-4" /> Создать карточку</>
            ) : (
              <><Save className="w-4 h-4" /> Сохранить</>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}