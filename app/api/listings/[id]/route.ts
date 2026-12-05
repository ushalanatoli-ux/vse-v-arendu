import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { listingSchema } from '@/lib/validators';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 });

  const { media, ...rest } = await req.json();
  const parsed = listingSchema.safeParse(rest);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const { data: owned } = await sb.from('listings').select('id,user_id').eq('id', params.id).maybeSingle();
  if (!owned || owned.user_id !== user.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { error } = await sb.from('listings').update(parsed.data).eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (Array.isArray(media)) {
    await sb.from('listing_media').delete().eq('listing_id', params.id);
    if (media.length) {
      await sb.from('listing_media').insert(media.map((m: any, i: number) => ({
        listing_id: params.id, type: m.type, url: m.url, sort_order: i,
      })));
    }
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 });

  const { data: owned } = await sb.from('listings').select('id,user_id').eq('id', params.id).maybeSingle();
  if (!owned || owned.user_id !== user.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { data: activeBookings } = await sb.from('bookings').select('id')
    .eq('listing_id', params.id)
    .in('status', ['new', 'confirmed']);
  if ((activeBookings ?? []).length > 0) {
    await sb.from('listings').update({ status: 'archived' }).eq('id', params.id);
    return NextResponse.json({ archived: true });
  }
  await sb.from('listings').delete().eq('id', params.id);
  return NextResponse.json({ deleted: true });
}