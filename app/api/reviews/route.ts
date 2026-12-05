import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { reviewSchema } from '@/lib/validators';
import { normalizePhone } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Ошибка' }, { status: 400 });
  }
  const { booking_id, client_phone, rating, text } = parsed.data;
  const phone = normalizePhone(client_phone);

  const { data: booking } = await supabaseAdmin.from('bookings')
    .select('id,listing_id,client_phone,status').eq('id', booking_id).maybeSingle();

  if (!booking) return NextResponse.json({ error: 'Заявка не найдена' }, { status: 404 });
  if (booking.status !== 'completed') {
    return NextResponse.json({ error: 'Отзыв можно оставить только для завершённой заявки' }, { status: 400 });
  }
  if (booking.client_phone !== phone) {
    return NextResponse.json({ error: 'Телефон не совпадает с номером в заявке' }, { status: 403 });
  }

  const { error } = await supabaseAdmin.from('reviews').insert({
    booking_id, listing_id: booking.listing_id,
    client_phone: phone, rating, text: text || null,
  });
  if (error) {
    return NextResponse.json({ error: error.code === '23505' ? 'Отзыв уже оставлен' : error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}