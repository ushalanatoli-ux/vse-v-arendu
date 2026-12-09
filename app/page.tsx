import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Search, FileText, Package, Star } from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';
import { CITIES } from '@/lib/cities';
import { CategoryIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Аренда.by — аренда инструмента и техники в Беларуси',
  description: 'Аренда инструмента, стройтехники и оборудования в Минске и Бресте. Оплата при получении.',
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <section className="text-center mb-14 animate-fade-in-up">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-4 py-1.5 text-xs font-semibold mb-5">
          <span className="w-1.5 h-1.5 bg-brand rounded-full animate-pulse" />
          Оплата при получении
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-4 tracking-tight">
          Аренда инструмента <br className="hidden sm:block" />
          <span className="text-brand">без переплат</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Инструмент, стройтехника и оборудование в Минске и Бресте.
          Оформите заявку за минуту — оплата только при получении.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
        {CATEGORIES.map((c, i) => (
          <Link
            key={c.key}
            href={`/${c.key}`}
            className="group card-hover p-6 animate-fade-in-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <CategoryIcon category={c.key} className="w-7 h-7 text-brand" />
            </div>
            <h2 className="text-xl font-bold mb-1.5 flex items-center justify-between">
              {c.title}
              <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-brand group-hover:translate-x-1 transition-all" />
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">{c.description}</p>
          </Link>
        ))}
      </section>

      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6">Как это работает</h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Package, text: 'Выберите категорию' },
            { icon: Search, text: 'Найдите инструмент и город' },
            { icon: FileText, text: 'Оставьте заявку' },
            { icon: Star, text: 'Получите и оплатите при получении' },
          ].map((s, i) => (
            <li key={i} className="card p-4 relative overflow-hidden group">
              <div className="absolute -top-4 -right-4 text-7xl font-black text-slate-50 group-hover:text-brand-50 transition-colors select-none">
                {i + 1}
              </div>
              <div className="relative">
                <s.icon className="w-6 h-6 text-brand mb-3" strokeWidth={1.75} />
                <div className="text-sm font-medium leading-snug">{s.text}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">Города</h2>
        <div className="flex flex-wrap gap-3">
          {CITIES.map(c => (
            <Link key={c.key} href={`/instrument?city=${c.key}`} className="btn-secondary">
              {c.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}