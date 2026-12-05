'use client';
import { useState } from 'react';

export default function TelegramLink({ alreadyLinked }: { alreadyLinked: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setError(null); setLoading(true);
    try {
      const res = await fetch('/api/telegram/link', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка');
      setUrl(data.url);
      window.open(data.url, '_blank');
    } catch (e: any) {
      setError(e.message);
    } finally { setLoading(false); }
  }

  return (
    <div>
      <button className="btn-secondary" onClick={onClick} disabled={loading}>
        {loading ? '...' : (alreadyLinked ? 'Перегенерировать ссылку' : 'Сгенерировать ссылку /start')}
      </button>
      {url && (
        <p className="text-xs mt-2 break-all">
          Откройте в Telegram: <a href={url} className="text-brand underline" target="_blank" rel="noreferrer">{url}</a>
        </p>
      )}
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
    </div>
  );
}