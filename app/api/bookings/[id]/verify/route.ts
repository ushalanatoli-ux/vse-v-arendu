import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { normalizePhone } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { phone } = await req.json();
  const { data } = await supabaseAdmin.from('bookings')
    .select('client_phone').eq('id', params.id).maybeSingle();
  if (!data) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: normalizePhone(phone) === data.client_phone });
}