export type Category = 'instrument' | 'stroytehnika' | 'oborudovanie';
export type City = 'minsk' | 'brest';
export type Role = 'renter' | 'admin';
export type ListingStatus = 'active' | 'hidden' | 'archived';
export type BookingStatus = 'new' | 'confirmed' | 'declined' | 'completed' | 'cancelled';

export interface UserRow {
  id: string;
  email: string;
  role: Role;
  telegram_chat_id: string | null;
  telegram_link_token: string | null;
  name: string | null;
  phone: string | null;
  city: string | null;
  blocked: boolean;
  created_at: string;
}

export interface ListingRow {
  id: string;
  user_id: string;
  category: Category;
  subcategory: string | null;
  title: string;
  slug: string;
  city: City;
  price_per_day: number;
  price_week: number | null;
  price_month: number | null;
  deposit: number | null;
  description: string;
  kit: string | null;
  delivery_info: string | null;
  delivery_available: boolean;
  status: ListingStatus;
  created_at: string;
}

export interface MediaRow {
  id: string;
  listing_id: string;
  type: 'photo' | 'video';
  url: string;
  sort_order: number;
}

export interface BookingRow {
  id: string;
  listing_id: string;
  renter_id: string | null;
  client_name: string;
  client_phone: string;
  client_email: string | null;
  start_date: string;
  end_date: string;
  comment: string | null;
  status: BookingStatus;
  created_at: string;
}

export interface ReviewRow {
  id: string;
  booking_id: string;
  listing_id: string;
  client_phone: string;
  rating: number;
  text: string | null;
  is_hidden: boolean;
  created_at: string;
}

export interface ListingWithMedia extends ListingRow {
  listing_media: MediaRow[];
  avg_rating?: number;
  reviews_count?: number;
}