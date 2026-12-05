import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { UserRow } from '@/types/db';

export async function getCurrentUser(): Promise<UserRow | null> {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from('users').select('*').eq('id', user.id).single();
  return (data as UserRow) ?? null;
}

export async function requireUser(): Promise<UserRow> {
  const u = await getCurrentUser();
  if (!u) redirect('/auth/login');
  return u;
}

export async function requireAdmin(): Promise<UserRow> {
  const u = await getCurrentUser();
  if (!u || u.role !== 'admin') redirect('/');
  return u;
}