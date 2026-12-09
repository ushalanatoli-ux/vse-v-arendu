'use client';
import { useState } from 'react';
import { Star, Phone, MessageSquare, Loader2, Send, CheckCircle2 } from 'lucide-react';

export default function ReviewForm({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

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
      setIsError(false);
      setMessage('Отзыв успешно добавлен. Спасибо!');
      (e.target as HTMLFormElement).reset();
    } catch (e: any) {
      setIsError(true);
      setMessage('Ошибка: ' + e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 space-y-4 animate-fade-in-up">
      <h3 className="font-bold text-lg flex items-center gap-2 pb-3 border-b border-slate-100">
        <Star className="w-4 h-4 text-amber-500 fill-amber-400" strokeWidth={0} /> Оставить отзыв
      </h3>

      <div>
        <label className="label flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-slate-400" /> Телефон из заявки *
        </label>
        <input name="client_phone" required placeholder="+375291234567" className="input" />
      </div>

      <div>
        <label className="label flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-slate-400" /> Оценка *
        </label>
        <select name="rating" required className="input" defaultValue="5">
          {[5, 4, 3, 2, 1].map(n => (
            <option key={n} value={n}>{n} {'★'.repeat(n)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Текст
        </label>
        <textarea name="text" rows={3} className="input" placeholder="Поделитесь впечатлением..." />
      </div>

      {message && (
        <div className={`text-sm flex items-center gap-1.5 rounded-lg p-2.5 border ${isError ? 'text-red-600 bg-red-50 border-red-100' : 'text-brand-700 bg-brand-50 border-brand-100'}`}>
          {!isError && <CheckCircle2 className="w-4 h-4" />}
          {message}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Отправка...</>
        ) : (
          <><Send className="w-4 h-4" /> Отправить отзыв</>
        )}
      </button>
    </form>
  );
}