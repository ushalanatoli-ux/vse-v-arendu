'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
  
  // Отслеживаем выбранную категорию, чтобы менять список подкатегорий
  const [category, setCategory] = useState<Category>(initial?.category ?? 'instrument');
  const subcats = getSubcategories(category);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (media.filter(m => m.type === 'photo').length < 3) {
      setError('Нужно минимум 3 фото'); return;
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
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error || 'Ошибка сохранения'); return; }
    router.push('/account');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="label">Название *</label>
          <input name="title" required defaultValue={initial?.title} className="input" /></div>
          
        <div><label className="label">Категория *</label>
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
        
        <div><label className="label">Подкатегория (Вид) *</label>
          <select name="subcategory" required defaultValue={initial?.subcategory ?? ''} className="input">
            <option value="" disabled>Выберите вид...</option>
            {subcats.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        
        <div><label className="label">Город *</label>
          <select name="city" required defaultValue={initial?.city ?? 'minsk'} className="input">
            {CITIES.map(c => <option key={c.key} value={c.key}>{c.title}</option>)}
          </select>
        </div>
        
        <div><label className="label">Цена / сутки (BYN) *</label>
          <input name="price_per_day" required type="number" step="0.01" defaultValue={initial?.price_per_day} className="input" /></div>
        <div><label className="label">Цена / неделя</label>
          <input name="price_week" type="number" step="0.01" defaultValue={initial?.price_week ?? ''} className="input" /></div>
        <div><label className="label">Цена / месяц</label>
          <input name="price_month" type="number" step="0.01" defaultValue={initial?.price_month ?? ''} className="input" /></div>
        <div><label className="label">Залог (0 = без залога)</label>
          <input name="deposit" type="number" step="0.01" defaultValue={initial?.deposit ?? ''} className="input" /></div>
      </div>
      
      <div><label className="label">Описание *</label>
        <textarea name="description" required rows={5} defaultValue={initial?.description} className="input" /></div>
      <div><label className="label">Комплектация</label>
        <textarea name="kit" rows={3} defaultValue={initial?.kit ?? ''} className="input" /></div>
      <div><label className="label">Доставка — детали</label>
        <input name="delivery_info" defaultValue={initial?.delivery_info ?? ''} className="input" /></div>
      <div className="flex items-center gap-2">
        <input type="checkbox" name="delivery_available" defaultChecked={initial?.delivery_available} id="del" />
        <label htmlFor="del" className="text-sm">Доставка доступна</label>
      </div>
      
      {mode === 'edit' && (
        <div><label className="label">Статус</label>
          <select name="status" defaultValue={initial?.status ?? 'active'} className="input">
            <option value="active">Активна</option>
            <option value="hidden">Скрыта</option>
            <option value="archived">В архиве</option>
          </select></div>
      )}
      
      <div>
        <label className="label">Фото (3–10) и видео (опционально)</label>
        <PhotoUploader initial={initialMedia} onChange={setMedia} />
      </div>
      
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <button className="btn-primary" disabled={saving}>
        {saving ? 'Сохранение...' : (mode === 'create' ? 'Создать карточку' : 'Сохранить')}
      </button>
    </form>
  );
}