'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function BookingForm({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      listing_id: listingId,
      client_name: fd.get('client_name'),
      client_phone: phone,
      client_email: fd.get('client_email') || '',
      start_date: fd.get('start_date'),
      end_date: fd.get('end_date'),
      comment: fd.get('comment') || '',
    };
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка отправки');
      // сохраняем телефон в sessionStorage чтобы открыть /booking/[id]
      sessionStorage.setItem(`booking-phone-${data.id}`, phone);
      router.push(`/booking/${data.id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <h3 className="font-semibold text-lg">Оставить заявку</h3>
      <div>
        <label className="label">Имя *</label>
        <input name="client_name" required minLength={2} className="input" />
      </div>
      <div>
        <label className="label">Телефон *</label>
        <input
          name="client_phone" required value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="+375291234567" className="input" />
      </div>
      <div>
        <label className="label">Email (необязательно)</label>
        <input name="client_email" type="email" className="input" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Дата с *</label>
          <input name="start_date" type="date" required className="input" />
        </div>
        <div>
          <label className="label">Дата по *</label>
          <input name="end_date" type="date" required className="input" />
        </div>
      </div>
      <div>
        <label className="label">Комментарий</label>
        <textarea name="comment" rows={3} className="input" />
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="text-xs text-slate-500">Оплата при получении. Онлайн-оплаты нет.</div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Отправка...' : 'Отправить заявку'}
      </button>
    </form>
  );
}