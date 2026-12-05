import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import ListingForm from '@/components/ListingForm';

export const dynamic = 'force-dynamic';

export default async function EditListingPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const sb = createClient();
  const { data: listing } = await sb.from('listings').select('*, listing_media(*)')
    .eq('id', params.id).eq('user_id', user.id).maybeSingle();
  if (!listing) notFound();
  const media = (listing.listing_media ?? []).sort((a: any, b: any) => a.sort_order - b.sort_order);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Редактирование: {listing.title}</h2>
      <ListingForm mode="edit" listingId={listing.id} initial={listing}
        initialMedia={media.map((m: any) => ({ url: m.url, type: m.type, sort_order: m.sort_order }))} />
    </div>
  );
}