'use client';

import { useRouter } from 'next/navigation';
import type { BookingStatus } from '@/types/db';
import { BOOKING_STATUS_LABELS } from '@/lib/statuses';

const OPTIONS: BookingStatus[] = ['confirmed', 'declined', 'completed', 'cancelled'];

export default function BookingStatusActions({ id, current }: { id: string; current: BookingStatus }) {
  const router = useRouter();

  async function change(status: BookingStatus) {
    await fetch(`/api/bookings/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  return (
    <select
      className="input mt-2 text-xs"
      value={current}
      onChange={e => change(e.target.value as BookingStatus)}
    >
      {OPTIONS.map(o => (
        <option key={o} value={o}>
          {BOOKING_STATUS_LABELS[o]}
        </option>
      ))}
    </select>
  );
}