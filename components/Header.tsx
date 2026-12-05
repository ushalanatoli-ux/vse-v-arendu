'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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
    <header className="border-b bg-white">
      <div className="container-x flex items-center justify-between h-16">
        <Link href="/" className="font-bold text-lg text-brand">
          Всё в аренду
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/instrument">Инструмент</Link>
          <Link href="/stroytehnika">Стройтехника</Link>
          <Link href="/oborudovanie">Оборудование</Link>
          {loaded && (
            user ? (
              <>
                {user.isAdmin && (
                  <Link href="/admin" className="text-red-600">Админ</Link>
                )}
                <Link href="/account" className="btn-secondary">Кабинет</Link>
              </>
            ) : (
              <>
                <Link href="/auth/login">Вход</Link>
                <Link href="/auth/register" className="btn-primary">Регистрация</Link>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  );
}