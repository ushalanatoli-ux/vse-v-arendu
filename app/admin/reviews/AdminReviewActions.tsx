'use client';
import { useRouter } from 'next/navigation';

export default function AdminReviewActions({ id, hidden }: { id: string; hidden: boolean }) {
  const router = useRouter();
  async function toggle() {
    await fetch(`/api/admin/reviews/${id}/hide`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hidden: !hidden }),
    });
    router.refresh();
  }
  return <button className="btn-secondary text-xs" onClick={toggle}>{hidden ? 'Показать' : 'Скрыть'}</button>;
}