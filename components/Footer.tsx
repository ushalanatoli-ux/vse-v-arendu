export default function Footer() {
  return (
    <footer className="border-t bg-white py-6 mt-12">
      <div className="container-x text-sm text-slate-500 text-center">
        © {new Date().getFullYear()} Всё в аренду — аренда в Беларуси. Оплата при получении.
      </div>
    </footer>
  );
}