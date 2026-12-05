-- ============ USERS ============
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'renter' check (role in ('renter','admin')),
  telegram_chat_id text,
  telegram_link_token text,
  name text,
  phone text,
  city text,
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Trigger: create public.users on auth signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, role)
  values (new.id, new.email, 'renter')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============ LISTINGS ============
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  category text not null check (category in ('instrument','stroytehnika','oborudovanie')),
  subcategory text,
  title text not null,
  slug text not null unique,
  city text not null check (city in ('minsk','brest')),
  price_per_day numeric(10,2) not null check (price_per_day >= 0),
  price_week numeric(10,2),
  price_month numeric(10,2),
  deposit numeric(10,2),
  description text not null,
  kit text,
  delivery_info text,
  delivery_available boolean not null default false,
  status text not null default 'active' check (status in ('active','hidden','archived')),
  created_at timestamptz not null default now()
);
create index if not exists idx_listings_cat_city_status
  on public.listings(category, city, status);

-- ============ LISTING MEDIA ============
create table if not exists public.listing_media (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  type text not null check (type in ('photo','video')),
  url text not null,
  sort_order int not null default 0
);
create index if not exists idx_media_listing on public.listing_media(listing_id, sort_order);

-- ============ BOOKINGS ============
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  renter_id uuid references public.users(id),
  client_name text not null,
  client_phone text not null,
  client_email text,
  start_date date not null,
  end_date date not null,
  comment text,
  status text not null default 'new'
    check (status in ('new','confirmed','declined','completed','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists idx_bookings_listing on public.bookings(listing_id);
create index if not exists idx_bookings_phone on public.bookings(client_phone);

-- ============ REVIEWS ============
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  client_phone text not null,
  rating int not null check (rating between 1 and 5),
  text text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_listing on public.reviews(listing_id);

-- ============ RLS ============
alter table public.users enable row level security;
alter table public.listings enable row level security;
alter table public.listing_media enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;

-- users: читать своих, админ — всех
create policy users_self_select on public.users for select using (auth.uid() = id);
create policy users_self_update on public.users for update using (auth.uid() = id);

-- listings: активные — всем; свои — владельцу; админ — все
create policy listings_public_select on public.listings for select
  using (status = 'active' or auth.uid() = user_id or exists(
    select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'
  ));
create policy listings_owner_insert on public.listings for insert with check (auth.uid() = user_id);
create policy listings_owner_update on public.listings for update using (auth.uid() = user_id);
create policy listings_owner_delete on public.listings for delete using (auth.uid() = user_id);

-- listing_media: видимость = видимость листинга
create policy media_select on public.listing_media for select using (
  exists(select 1 from public.listings l where l.id = listing_id and
    (l.status = 'active' or l.user_id = auth.uid() or exists(
      select 1 from public.users u where u.id = auth.uid() and u.role='admin'
    )))
);
create policy media_write on public.listing_media for all using (
  exists(select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
) with check (
  exists(select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
);

-- bookings: создание — всем (гость); чтение — владелец карточки или админ
create policy bookings_insert_public on public.bookings for insert with check (true);
create policy bookings_read_owner on public.bookings for select using (
  exists(select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  or exists(select 1 from public.users u where u.id = auth.uid() and u.role='admin')
);
create policy bookings_update_owner on public.bookings for update using (
  exists(select 1 from public.listings l where l.id = listing_id and l.user_id = auth.uid())
  or exists(select 1 from public.users u where u.id = auth.uid() and u.role='admin')
);

-- reviews: чтение опубликованных — всем; создание — через service role (API)
create policy reviews_read_public on public.reviews for select using (
  is_hidden = false or exists(
    select 1 from public.users u where u.id = auth.uid() and u.role='admin'
  )
);

-- ============ Storage bucket ============
insert into storage.buckets (id, name, public)
values ('listing-media', 'listing-media', true)
on conflict (id) do nothing;

create policy storage_public_read on storage.objects for select
  using (bucket_id = 'listing-media');
create policy storage_auth_insert on storage.objects for insert
  with check (bucket_id = 'listing-media' and auth.role() = 'authenticated');
create policy storage_auth_delete on storage.objects for delete
  using (bucket_id = 'listing-media' and auth.uid()::text = (storage.foldername(name))[1]);

-- ============ Views ============
create or replace view public.listing_ratings as
select listing_id,
       round(avg(rating)::numeric, 2) as avg_rating,
       count(*) as reviews_count
from public.reviews where is_hidden = false
group by listing_id;

-- ============ GRANTS ============
-- Supabase не выдаёт автоматически SELECT на view для anon/authenticated.
-- Без этого /[category] падает на запросе рейтингов для гостя.
grant select on public.listing_ratings to anon, authenticated;

-- ============ GRANTS ============
-- Supabase не всегда выдаёт GRANT автоматически при создании таблиц
-- через SQL Editor. Без этих строк приложение получит:
--   permission denied for table users
-- Политики RLS работают только ПОВЕРХ выданных GRANT'ов.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.users          to authenticated;
grant select, insert, update, delete on public.listings        to authenticated;
grant select, insert, update, delete on public.listing_media   to authenticated;
grant select, insert, update, delete on public.bookings        to authenticated;
grant select, insert, update, delete on public.reviews         to authenticated;

grant select on public.listings       to anon;
grant select on public.listing_media  to anon;
grant select on public.reviews        to anon;
grant select on public.listing_ratings to anon, authenticated;

grant usage, select on all sequences in schema public to authenticated;