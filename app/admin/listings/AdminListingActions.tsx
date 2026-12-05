'use client';
import { useRouter } from 'next/navigation';

export default function AdminListingActions({ id, current }: { id: string; current: string }) {
  const router = useRouter();
  async function setStatus(status: string) {
    await fetch(`/api/admin/listings/${id}/status`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
    });
    router.refresh();
  }
  return (
    <div className="flex gap-1">
      {current !== 'hidden' && <button className="btn-secondary text-xs" onClick={() => setStatus('hidden')}>Скрыть</button>}
      {current !== 'archived' && <button className="btn-secondary text-xs" onClick={() => setStatus('archived')}>В архив</button>}
      {current !== 'active' && <button className="btn-secondary text-xs" onClick={() => setStatus('active')}>Вернуть</button>}
    </div>
  );
}