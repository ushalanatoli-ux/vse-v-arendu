'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface MediaItem { url: string; type: 'photo' | 'video'; sort_order: number; }

export default function PhotoUploader({
  initial = [], onChange, max = 10,
}: { initial?: MediaItem[]; onChange: (items: MediaItem[]) => void; max?: number }) {
  const [items, setItems] = useState<MediaItem[]>(initial);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList, type: 'photo' | 'video') {
    if (items.length + files.length > max) { setError(`Максимум ${max} файлов`); return; }
    setError(null);
    setUploading(true);
    const sb = createClient();
    const uploaded: MediaItem[] = [...items];
    try {
      for (const file of Array.from(files)) {
        const ext = file.name.split('.').pop() || 'bin';
        const path = `public/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await sb.storage.from('listing-media').upload(path, file);
        if (upErr) throw upErr;
        const { data } = sb.storage.from('listing-media').getPublicUrl(path);
        uploaded.push({ url: data.publicUrl, type, sort_order: uploaded.length });
      }
      setItems(uploaded);
      onChange(uploaded);
    } catch (e: any) {
      setError(e.message);
    } finally { setUploading(false); }
  }

  function move(idx: number, dir: -1 | 1) {
    const next = [...items];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    next.forEach((it, i) => it.sort_order = i);
    setItems(next); onChange(next);
  }

  function remove(idx: number) {
    const next = items.filter((_, i) => i !== idx);
    next.forEach((it, i) => it.sort_order = i);
    setItems(next); onChange(next);
  }

  return (
    <div>
      <div className="mb-2">
        <label className="btn-secondary cursor-pointer">
          {uploading ? 'Загрузка...' : 'Добавить фото'}
          <input type="file" accept="image/*" multiple hidden
            onChange={e => e.target.files && upload(e.target.files, 'photo')} />
        </label>
        <label className="btn-secondary cursor-pointer ml-2">
          Добавить видео (1)
          <input type="file" accept="video/*" hidden
            onChange={e => e.target.files && upload(e.target.files, 'video')} />
        </label>
      </div>
      {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
      <div className="grid grid-cols-3 gap-2">
        {items.map((it, i) => (
          <div key={i} className="relative card overflow-hidden">
            {it.type === 'photo'
              ? <img src={it.url} className="w-full aspect-square object-cover" />
              : <video src={it.url} className="w-full aspect-square object-cover" />}
            <div className="absolute top-1 right-1 flex gap-1">
              <button type="button" onClick={() => move(i, -1)} className="bg-white/80 px-1 rounded text-xs">↑</button>
              <button type="button" onClick={() => move(i, 1)} className="bg-white/80 px-1 rounded text-xs">↓</button>
              <button type="button" onClick={() => remove(i)} className="bg-red-500 text-white px-1 rounded text-xs">×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}