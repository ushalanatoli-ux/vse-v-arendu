'use client';
import { useState } from 'react';

export default function BookingPhoneGate({ bookingId, children }: { bookingId: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setLoading(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      if (res.ok) {
        sessionStorage.setItem(`booking-phone-${bookingId}`, phone);
        setOpen(true);
      } else {
        setError('Телефон не совпадает с номером в заявке');
      }
    } finally { setLoading(false); }
  }

  if (open) return <>{children}</>;
  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <p className="text-sm text-slate-600">Введите телефон, указанный при подаче заявки:</p>
      <input className="input" value={phone} onChange={e => setPhone(e.target.value)}
        placeholder="+375291234567" required />
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <button className="btn-primary" disabled={loading}>{loading ? '...' : 'Открыть'}</button>
    </form>
  );
}