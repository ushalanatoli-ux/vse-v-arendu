'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, LayoutDashboard, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';
import { CategoryIcon } from '@/components/icons';

export default function Header() {
  const [user, setUser] = useState<{ email: string; isAdmin: boolean } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoaded(true));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="container-x flex items-center justify-between py-3 gap-4">
        <Link href="/" className="text-2xl font-black tracking-tighter shrink-0">
          <span className="text-brand">аренда</span>
          <span className="text-slate-800">.by</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-2xl relative hidden md:block">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Поиск. Например, 'перфоратор'"
            className="w-full bg-slate-100 hover:bg-slate-50 focus:bg-white rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none border border-transparent focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all"
          />
        </form>

        <div className="flex items-center gap-2 sm:gap-3 text-sm font-semibold shrink-0">
          {loaded && (user ? (
            <>
              <Link
                href="/account"
                className="btn-primary text-sm hidden sm:inline-flex"
              >
                <LayoutDashboard className="w-4 h-4" /> Кабинет
              </Link>
              {user.isAdmin && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 px-2 py-2 rounded-lg hover:bg-red-50 transition"
                >
                  <ShieldCheck className="w-4 h-4" /> Админ
                </Link>
              )}
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hidden sm:inline-flex items-center gap-1.5 text-slate-600 hover:text-brand transition px-2 py-2 rounded-lg hover:bg-slate-100">
                <LogIn className="w-4 h-4" /> Вход
              </Link>
              <Link href="/auth/register" className="btn-primary text-sm">
                <UserPlus className="w-4 h-4" /> Регистрация
              </Link>
            </>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-100">
        <div className="container-x flex items-center gap-1 h-12 text-sm font-medium overflow-x-auto scrollbar-thin">
          {CATEGORIES.map(c => (
            <Link
              key={c.key}
              href={`/${c.key}`}
              className="flex items-center gap-2 text-slate-700 hover:text-brand whitespace-nowrap px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors group"
            >
              <span className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-white flex items-center justify-center transition-colors">
                <CategoryIcon category={c.key} className="w-4 h-4 text-slate-600 group-hover:text-brand" />
              </span>
              {c.title}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}