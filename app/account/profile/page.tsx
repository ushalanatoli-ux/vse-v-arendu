import { requireUser } from '@/lib/auth';
import ProfileForm from './ProfileForm';
import TelegramLink from './TelegramLink';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-semibold mb-3">Профиль</h2>

      <ProfileForm
        initial={{
          name: user.name ?? '',
          phone: user.phone ?? '',
          city: user.city ?? '',
        }}
      />

      <div className="mt-6 card p-4">
        <h3 className="font-semibold mb-2">Telegram</h3>
        <p className="text-sm text-slate-600 mb-2">
          {user.telegram_chat_id ? '✅ Привязан' : '❌ Не привязан'}
        </p>
        <TelegramLink alreadyLinked={!!user.telegram_chat_id} />
      </div>
    </div>
  );
}