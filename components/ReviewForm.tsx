'use client';
import { useState } from 'react';

export default function ReviewForm({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: bookingId,
          client_phone: fd.get('client_phone'),
          rating: Number(fd.get('rating')),
          text: fd.get('text') || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      setMessage('Отзыв успешно добавлен. Спасибо!');
      (e.target as HTMLFormElement).reset();
    } catch (e: any) {
      setMessage('Ошибка: ' + e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <h3 className="font-semibold text-lg">Оставить отзыв</h3>
      <div>
        <label className="label">Телефон, указанный в заявке *</label>
        <input name="client_phone" required placeholder="+375291234567" className="input" />
      </div>
      <div>
        <label className="label">Оценка *</label>
        <select name="rating" required className="input" defaultValue="5">
          {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} ★</option>)}
        </select>
      </div>
      <div>
        <label className="label">Текст</label>
        <textarea name="text" rows={3} className="input" />
      </div>
      {message && <div className="text-sm text-brand">{message}</div>}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Отправка...' : 'Отправить отзыв'}
      </button>
    </form>
  );
}