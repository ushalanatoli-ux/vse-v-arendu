import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="container-x py-8">
      <h1 className="text-2xl font-bold mb-4">Админ-панель</h1>
      <nav className="flex gap-2 mb-6 text-sm">
        <Link href="/admin" className="btn-secondary">Обзор</Link>
        <Link href="/admin/renters" className="btn-secondary">Арендодатели</Link>
        <Link href="/admin/listings" className="btn-secondary">Карточки</Link>
        <Link href="/admin/bookings" className="btn-secondary">Сделки</Link>
        <Link href="/admin/reviews" className="btn-secondary">Отзывы</Link>
      </nav>
      {children}
    </div>
  );
}