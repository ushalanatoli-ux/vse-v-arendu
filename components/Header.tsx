'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CATEGORIES } from '@/lib/categories';

type Me = { email: string; isAdmin: boolean } | null;

export default function Header() {
  const [user, setUser] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);
  
  // Состояния для поиска
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoaded(true));
  }, []);

  // Обработчик отправки поиска
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <header className="bg-white border-b border-slate-200">
      {/* Верхняя строка: Логотип, Поиск, Авторизация */}
      <div className="container-x flex items-center justify-between py-4 gap-4">
        <Link href="/" className="text-3xl font-black text-brand tracking-tighter">
          аренда<span className="text-slate-800">.by</span>
        </Link>

        {/* Оборачиваем поиск в форму */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl relative">
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск в каталоге. Например, 'перфоратор'" 
            className="w-full bg-slate-100 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-brand/30 text-sm"
          />
          <button 
            type="submit" 
            className="absolute right-3 top-2.5 text-slate-400 hover:text-brand transition"
            title="Найти"
          >
            🔍
          </button>
        </form>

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