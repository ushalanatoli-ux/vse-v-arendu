import { supabaseAdmin } from '@/lib/supabase/admin';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminRenters() {
  const { data } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('role', 'renter')
    .order('created_at', { ascending: false });

  return (
    <div className="card divide-y">
      {(data ?? []).map(u => (
        <div key={u.id} className="p-3 flex justify-between items-center">
          <div>
            <div className="font-medium">{u.name || u.email}</div>
            <div className="text-sm text-slate-500">
              {u.email} · Регистрация: {formatDate(u.created_at)}
            </div>
            <div className="text-xs">Telegram: {u.telegram_chat_id ? '✅' : '—'}</div>
          </div>
          <div
            className={`text-xs px-2 py-1 rounded ${
              u.blocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}
          >
            {u.blocked ? 'Заблокирован' : 'Активен'}
          </div>
        </div>
      ))}
      {(data ?? []).length === 0 && (
        <div className="p-6 text-center text-slate-500">Нет арендодателей.</div>
      )}
    </div>
  );
}