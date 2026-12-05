'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    const sb = createClient();              // ← внутри обработчика
    const fd = new FormData(e.currentTarget);
    const { error } = await sb.auth.signUp({
      email: String(fd.get('email')),
      password: String(fd.get('password')),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setLoading(false);
    if (error) setError(error.message);
    else setInfo('Проверьте email для подтверждения регистрации');
  }

  return (
    <div className="container-x py-12 max-w-md">
      <h1 className="text-2xl font-bold mb-4">Регистрация арендодателя</h1>
      <form onSubmit={onSubmit} className="card p-4 space-y-3">
        <div>
          <label className="label">Email *</label>
          <input name="email" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Пароль *</label>
          <input name="password" type="password" required minLength={6} className="input" />
        </div>
        {error && <div className="text-red-600 text-sm">{error}</div>}
        {info && <div className="text-brand text-sm">{info}</div>}
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? '...' : 'Зарегистрироваться'}
        </button>
      </form>
      <p className="mt-3 text-sm text-center">
        Уже есть аккаунт?{' '}
        <Link href="/auth/login" className="text-brand">
          Войти
        </Link>
      </p>
    </div>
  );
}