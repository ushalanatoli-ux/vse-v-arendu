import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const VALID = ['confirmed', 'declined', 'completed', 'cancelled'];

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 });
  const { status } = await req.json();
  if (!VALID.includes(status)) return NextResponse.json({ error: 'invalid status' }, { status: 400 });
  const { error } = await sb.from('bookings').update({ status }).eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}