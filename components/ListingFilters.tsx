'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { CITIES } from '@/lib/cities';

export default function ListingFilters() {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.push('?' + next.toString());
  }

  return (
    <form className="card p-4 mb-6 grid grid-cols-1 md:grid-cols-5 gap-3">
      <select
        className="input"
        value={params.get('city') ?? ''}
        onChange={e => update('city', e.target.value)}
      >
        <option value="">Все города</option>
        {CITIES.map(c => <option key={c.key} value={c.key}>{c.title}</option>)}
      </select>
      <input className="input" type="number" placeholder="Цена от" defaultValue={params.get('min') ?? ''}
        onBlur={e => update('min', e.target.value)} />
      <input className="input" type="number" placeholder="Цена до" defaultValue={params.get('max') ?? ''}
        onBlur={e => update('max', e.target.value)} />
      <select className="input" value={params.get('delivery') ?? ''} onChange={e => update('delivery', e.target.value)}>
        <option value="">Доставка</option>
        <option value="yes">Есть</option>
        <option value="no">Нет</option>
      </select>
      <button type="button" className="btn-secondary"
        onClick={() => router.push(window.location.pathname)}>Сбросить</button>
    </form>
  );
}