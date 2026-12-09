import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 mt-16">
      <div className="container-x flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <span className="text-lg font-black tracking-tighter">
            <span className="text-brand">аренда</span>
            <span className="text-slate-800">.by</span>
          </span>
          <span className="text-slate-300">·</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
        <div className="text-center sm:text-right">
          Аренда в Беларуси · <span className="text-slate-700 font-medium">Оплата при получении</span>
        </div>
      </div>
    </footer>
  );
}