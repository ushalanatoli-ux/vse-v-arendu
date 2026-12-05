import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-x py-20 text-center">
      <h1 className="text-4xl font-bold mb-3">404</h1>
      <p className="text-slate-600 mb-6">Страница не найдена</p>
      <Link href="/" className="btn-primary">
        На главную
      </Link>
    </div>
  );
}
