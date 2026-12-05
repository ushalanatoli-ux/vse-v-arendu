import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { listingSchema } from '@/lib/validators';
import { uniqueSlug } from '@/lib/slug';

export async function POST(req: NextRequest) {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 });

  const body = await req.json();
  const { media, ...rest } = body;
  const parsed = listingSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Ошибка валидации' },
      { status: 400 }
    );
  }

  // Проверяем занятые slug через service role,
  // иначе RLS скроет архивные карточки других арендодателей → 23505.
  const { data: existing } = await supabaseAdmin
    .from('listings')
    .select('slug')
    .eq('category', parsed.data.category);
  const taken = new Set((existing ?? []).map(r => r.slug));
  const slug = uniqueSlug(parsed.data.title, taken);

  // INSERT — от имени пользователя (RLS listings_owner_insert пропустит)
  const { data: listing, error } = await sb
    .from('listings')
    .insert({
      ...parsed.data,
      user_id: user.id,
      slug,
      subcategory: parsed.data.subcategory || null,
      kit: parsed.data.kit || null,
      delivery_info: parsed.data.delivery_info || null,
    })
    .select()
    .single();

  if (error || !listing) {
    return NextResponse.json({ error: error?.message ?? 'Ошибка сохранения' }, { status: 500 });
  }

  if (Array.isArray(media) && media.length) {
    await sb.from('listing_media').insert(
      media.map((m: any, i: number) => ({
        listing_id: listing.id,
        type: m.type,
        url: m.url,
        sort_order: i,
      }))
    );
  }

  return NextResponse.json({ id: listing.id });
}