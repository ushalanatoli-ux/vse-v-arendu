import ListingForm from '@/components/ListingForm';
export default function NewListingPage() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Новая карточка</h2>
      <ListingForm mode="create" />
    </div>
  );
}