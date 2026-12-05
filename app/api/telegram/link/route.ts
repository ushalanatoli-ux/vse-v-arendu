import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import crypto from 'crypto';

export async function POST() {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 });
  const token = crypto.randomBytes(12).toString('hex');
  await sb.from('users').update({ telegram_link_token: token }).eq('id', user.id);
  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? 'vse_v_arendu_bot';
  return NextResponse.json({ url: `https://t.me/${botUsername}?start=${token}` });
}