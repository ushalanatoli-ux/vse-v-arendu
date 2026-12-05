'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const sb = createClient();              // ← внутри обработчика
    const fd = new FormData(e.currentTarget);
    const { error } = await sb.auth.signInWithPassword({
      email: String(fd.get('email')),
      password: String(fd.get('password')),
    });
    setLoading(false);
    if (error) setError(error.message);
    else {
      router.push('/account');
      router.refresh();
    }
  }

  return (
    <div className="container-x py-12 max-w-md">
      <h1 className="text-2xl font-bold mb-4">Вход</h1>
      <form onSubmit={onSubmit} className="card p-4 space-y-3">
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Пароль</label>
          <input name="password" type="password" required className="input" />
        </div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? '...' : 'Войти'}
        </button>
      </form>
      <p className="mt-3 text-sm text-center">
        Нет аккаунта?{' '}
        <Link href="/auth/register" className="text-brand">
          Регистрация
        </Link>
      </p>
    </div>
  );
}