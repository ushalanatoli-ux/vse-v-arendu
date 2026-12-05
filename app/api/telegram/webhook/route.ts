import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { tgSendMessage } from '@/lib/telegram';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-telegram-bot-api-secret-token');
  if (secret !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const update = await req.json();
  const msg = update.message;
  if (!msg?.text) return NextResponse.json({ ok: true });

  const chatId = String(msg.chat.id);
  const text: string = msg.text;

  if (text.startsWith('/start')) {
    const token = text.split(' ')[1];
    if (!token) {
      await tgSendMessage(chatId, 'Откройте ссылку из кабинета, чтобы привязать Telegram.');
      return NextResponse.json({ ok: true });
    }
    const { data: user } = await supabaseAdmin.from('users')
      .select('id').eq('telegram_link_token', token).maybeSingle();
    if (!user) {
      await tgSendMessage(chatId, 'Токен не найден или устарел.');
      return NextResponse.json({ ok: true });
    }
    await supabaseAdmin.from('users').update({
      telegram_chat_id: chatId,
      telegram_link_token: null,
    }).eq('id', user.id);
    await tgSendMessage(chatId, '✅ Telegram привязан к аккаунту «Всё в аренду». Теперь вы будете получать уведомления о заявках.');
  }
  return NextResponse.json({ ok: true });
}