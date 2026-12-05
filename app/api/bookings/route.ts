import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { bookingSchema } from '@/lib/validators';
import { normalizePhone } from '@/lib/utils';
import { tgSendMessage } from '@/lib/telegram';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Ошибка валидации' }, { status: 400 });
    }
    const data = parsed.data;
    const phone = normalizePhone(data.client_phone);

    const { data: booking, error } = await supabaseAdmin.from('bookings').insert({
      listing_id: data.listing_id,
      client_name: data.client_name,
      client_phone: phone,
      client_email: data.client_email || null,
      start_date: data.start_date,
      end_date: data.end_date,
      comment: data.comment || null,
      status: 'new',
    }).select().single();

    if (error || !booking) {
      return NextResponse.json({ error: error?.message ?? 'Не удалось создать заявку' }, { status: 500 });
    }

    // Получаем карточку + владельца
    const { data: listing } = await supabaseAdmin.from('listings')
      .select('id,title,user_id,slug,category,users(telegram_chat_id,email)')
      .eq('id', data.listing_id).single();

    const ownerChatId = (listing as any)?.users?.telegram_chat_id;
    if (ownerChatId) {
      await tgSendMessage(ownerChatId, [
        `🆕 <b>Новая заявка</b>`,
        `Карточка: ${listing?.title}`,
        `Клиент: ${data.client_name}`,
        `Телефон: ${phone}`,
        `Даты: ${data.start_date} — ${data.end_date}`,
        `Ссылка: ${process.env.NEXT_PUBLIC_SITE_URL}/account/bookings`,
      ].join('\n'));
    }
    // (Email-дубль — при отсутствии telegram, добавьте email-провайдер, напр. Resend)

    return NextResponse.json({ id: booking.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}