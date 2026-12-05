import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

  // Запрос через service_role — должен видеть все записи без RLS
  const { data, error } = await supabaseAdmin
    .from('bookings').select('id').limit(1);

  return NextResponse.json({
    urlPrefix: url.slice(0, 30),
    keyPrefix: key.slice(0, 20),
    keyLen: key.length,
    bookingsRead: error ? { error: error.message, code: error.code } : { ok: true, count: data?.length },
  });
}
