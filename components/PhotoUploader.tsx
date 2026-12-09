'use client';
import { useState } from 'react';
import { ImagePlus, Video, ArrowUp, ArrowDown, X, Loader2, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export interface MediaItem {
  url: string;
  type: 'photo' | 'video';
  sort_order: number;
}

export default function PhotoUploader({
  initial = [],
  onChange,
  max = 10,
}: {
  initial?: MediaItem[];
  onChange: (items: MediaItem[]) => void;
  max?: number;
}) {
  const [items, setItems] = useState<MediaItem[]>(initial);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList, type: 'photo' | 'video') {
    if (items.length + files.length > max) {
      setError(`Максимум ${max} файлов`);
      return;
    }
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
    } finally {
      setUploading(false);
    }
  }

  function move(idx: number, dir: -1 | 1) {
    const next = [...items];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    next.forEach((it, i) => (it.sort_order = i));
    setItems(next);
    onChange(next);
  }

  function remove(idx: number) {
    const next = items.filter((_, i) => i !== idx);
    next.forEach((it, i) => (it.sort_order = i));
    setItems(next);
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <label className={`btn-secondary cursor-pointer ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
          {uploading ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Загрузка...</>
          ) : (
            <><ImagePlus className="w-4 h-4" /> Добавить фото</>
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={e => e.target.files && upload(e.target.files, 'photo')}
          />
        </label>
        <label className={`btn-secondary cursor-pointer ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
          <Video className="w-4 h-4" /> Добавить видео
          <input
            type="file"
            accept="video/*"
            hidden
            onChange={e => e.target.files && upload(e.target.files, 'video')}
          />
        </label>
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-2.5">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {items.map((it, i) => (
          <div
            key={i}
            className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-square"
          >
            {it.type === 'photo' ? (
              <img src={it.url} className="w-full h-full object-cover" alt="" />
            ) : (
              <video src={it.url} className="w-full h-full object-cover" />
            )}

            {i === 0 && (
              <div className="absolute top-1.5 left-1.5 bg-brand text-white text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                Обложка
              </div>
            )}

            <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => move(i, -1)}
                className="w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-slate-700 flex items-center justify-center shadow-sm"
                aria-label="Выше"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                className="w-7 h-7 rounded-lg bg-white/95 hover:bg-white text-slate-700 flex items-center justify-center shadow-sm"
                aria-label="Ниже"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                className="w-7 h-7 rounded-lg bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-sm"
                aria-label="Удалить"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="col-span-3 sm:col-span-4 border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400">
            <ImagePlus className="w-8 h-8 mx-auto mb-2" strokeWidth={1.5} />
            <p className="text-sm">Минимум 3 фото. Перетащите файлы или нажмите «Добавить фото».</p>
          </div>
        )}
      </div>
    </div>
  );
}