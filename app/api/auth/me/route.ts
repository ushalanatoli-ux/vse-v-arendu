import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ user: null });

  const { data } = await sb.from('users').select('role').eq('id', user.id).single();
  return NextResponse.json({
    user: { email: user.email, isAdmin: data?.role === 'admin' },
  });
}
