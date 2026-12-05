import Link from 'next/link';
import type { Metadata } from 'next';
import { CATEGORIES } from '@/lib/categories';
import { CITIES } from '@/lib/cities';

export const metadata: Metadata = {
  title: 'Всё в аренду — аренда инструмента и техники в Беларуси',
  description: 'Аренда инструмента, стройтехники и оборудования в Минске и Бресте. Оплата при получении.',
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <div className="container-x py-10">
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Всё в аренду</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Аренда инструмента, стройтехники и оборудования в Беларуси. Оплата при получении.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {CATEGORIES.map(c => (
          <Link key={c.key} href={`/${c.key}`} className="card p-6 hover:shadow-md">
            <h2 className="text-xl font-semibold mb-2">{c.title}</h2>
            <p className="text-slate-600 text-sm">{c.description}</p>
          </Link>
        ))}
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-semibold mb-4">Как это работает</h2>
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {['Выберите категорию', 'Найдите инструмент и город', 'Оставьте заявку', 'Получите и оплатите при получении'].map((s, i) => (
            <li key={i} className="card p-4">
              <div className="text-brand font-bold mb-1">Шаг {i + 1}</div>
              <div className="text-sm">{s}</div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Города</h2>
        <div className="flex gap-3">
          {CITIES.map(c => (
            <Link key={c.key} href={`/instrument/${c.key}`} className="btn-secondary">
              {c.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}