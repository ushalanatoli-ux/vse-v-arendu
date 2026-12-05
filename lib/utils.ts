export function formatPrice(n: number | null | undefined) {
  if (n == null) return '—';
  return `${n.toFixed(2)} BYN`;
}

export function formatDate(d: string) {
  return new Date(d).toLocaleDateString('ru-RU');
}

export function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('375')) return '+' + digits;
  if (digits.length === 9) return '+375' + digits;
  if (digits.length === 10 && digits.startsWith('80')) return '+375' + digits.slice(2);
  return raw.trim();
}