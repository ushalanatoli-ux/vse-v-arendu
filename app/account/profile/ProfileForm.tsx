'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfileForm({ initial }: { initial: { name: string; phone: string; city: string } }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    await fetch('/api/account/profile', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: fd.get('name'), phone: fd.get('phone'), city: fd.get('city') }),
    });
    setSaving(false); router.refresh();
  }
  return (
    <form onSubmit={onSubmit} className="card p-4 space-y-3">
      <div><label className="label">Имя / название</label>
        <input name="name" defaultValue={initial.name} className="input" /></div>
      <div><label className="label">Телефон</label>
        <input name="phone" defaultValue={initial.phone} className="input" /></div>
      <div><label className="label">Город</label>
        <input name="city" defaultValue={initial.city} className="input" /></div>
      <button className="btn-primary" disabled={saving}>{saving ? 'Сохранение...' : 'Сохранить'}</button>
    </form>
  );
}