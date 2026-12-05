'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/categories';

type Me = { email: string; isAdmin: boolean } | null;

export default function Header() {
  const [user, setUser] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <header className="bg-white border-b border-slate-200">
      {/* Верхняя строка: Логотип, Поиск, Авторизация */}
      <div className="container-x flex items-center justify-between py-4 gap-4">
        <Link href="/" className="text-3xl font-black text-brand tracking-tighter">
          аренда<span className="text-slate-800">.by</span>
        </Link>

        <div className="flex-1 max-w-2xl relative">
          <input 
            type="text" 
            placeholder="Поиск в каталоге. Например, 'перфоратор'" 
            className="w-full bg-slate-100 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-brand/30 text-sm"
          />
          <span className="absolute right-3 top-2.5 text-slate-400">🔍</span>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium">
          {loaded && (
            user ? (
              <>
                {user.isAdmin && <Link href="/admin" className="text-red-600 hover:underline">Админ</Link>}
                <Link href="/account" className="bg-brand text-white px-4 py-2 rounded-lg hover:bg-brand-dark transition">Кабинет</Link>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="text-slate-600 hover:text-brand transition">Вход</Link>
                <Link href="/auth/register" className="bg-brand text-white px-4 py-2 rounded-lg hover:bg-brand-dark transition">Регистрация</Link>
              </>
            )
          )}
        </div>
      </div>

      {/* Нижняя строка: Категории */}
      <div className="border-t border-slate-100">
        <div className="container-x flex items-center gap-6 h-12 text-sm font-medium overflow-x-auto">
          {CATEGORIES.map(c => (
            <Link key={c.key} href={`/${c.key}`} className="flex items-center gap-2 text-slate-700 hover:text-brand whitespace-nowrap">
              <span className="text-lg">{c.icon}</span>
              {c.title}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}