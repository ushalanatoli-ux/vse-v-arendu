'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Phone, Mail, MessageSquare, User, Loader2, Send } from 'lucide-react';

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
      sessionStorage.setItem(`booking-phone-${data.id}`, phone);
      router.push(`/booking/${data.id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 space-y-4 animate-fade-in-up">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="font-bold text-lg">Оставить заявку</h3>
        <span className="badge-brand">Оплата при получении</span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="label flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-slate-400" /> Имя *
          </label>
          <input name="client_name" required minLength={2} className="input" placeholder="Иван" />
        </div>

        <div>
          <label className="label flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-slate-400" /> Телефон *
          </label>
          <input
            name="client_phone"
            required
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+375291234567"
            className="input"
          />
        </div>

        <div>
          <label className="label flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-slate-400" /> Email
            <span className="text-slate-400 font-normal">(необязательно)</span>
          </label>
          <input name="client_email" type="email" className="input" placeholder="you@example.com" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> С *
            </label>
            <input name="start_date" type="date" required className="input" />
          </div>
          <div>
            <label className="label flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> По *
            </label>
            <input name="end_date" type="date" required className="input" />
          </div>
        </div>

        <div>
          <label className="label flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Комментарий
          </label>
          <textarea name="comment" rows={3} className="input" placeholder="Уточните детали..." />
        </div>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg p-2.5">
          {error}
        </div>
      )}

      <p className="text-xs text-slate-500 text-center">
        Оплата при получении. Онлайн-оплаты нет.
      </p>

      <button type="submit" disabled={loading} className="btn-primary w-full btn-lg">
        {loading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Отправка...</>
        ) : (
          <><Send className="w-4 h-4" /> Отправить заявку</>
        )}
      </button>
    </form>
  );
}