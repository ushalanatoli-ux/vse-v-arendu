import { createClient as createSbClient } from '@supabase/supabase-js';

/**
 * Клиент без cookies — для sitemap, ISR-страниц и любых публичных read-операций.
 * Не привязан к request scope, работает при build-time рендере.
 */
export function createPublicClient() {
  return createSbClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}