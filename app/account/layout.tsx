import { requireUser } from '@/lib/auth';
import Link from 'next/link';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="container-x py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Кабинет: {user.name ?? user.email}</h1>
        <form action="/auth/signout" method="post">
          <button className="btn-secondary">Выйти</button>
        </form>
      </div>
      <nav className="flex gap-2 mb-6 text-sm">
        <Link href="/account" className="btn-secondary">Обзор</Link>
        <Link href="/account/listings/new" className="btn-secondary">+ Карточка</Link>
        <Link href="/account/bookings" className="btn-secondary">Заявки</Link>
        <Link href="/account/profile" className="btn-secondary">Профиль</Link>
        <Link href="/account/reviews" className="btn-secondary">Отзывы</Link>
      </nav>
      {children}
    </div>
  );
}