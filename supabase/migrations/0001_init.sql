-- Hotel SaaS — initial schema + RLS
-- Apply via Supabase SQL editor (or CLI once linked).
-- Multi-tenant: every row traces to a business owned by an auth user.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists businesses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  slug        text not null unique,
  logo        text,
  theme       jsonb not null default '{}'::jsonb,
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists businesses_user_id_idx on businesses (user_id);

create table if not exists pages (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses (id) on delete cascade,
  title        text not null default 'Home',
  published    boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists pages_business_id_idx on pages (business_id);

create table if not exists page_sections (
  id               uuid primary key default gen_random_uuid(),
  page_id          uuid not null references pages (id) on delete cascade,
  type             text not null,
  position         integer not null default 0,
  config           jsonb not null default '{}'::jsonb,
  section_version  integer not null default 1
);
create index if not exists page_sections_page_id_idx on page_sections (page_id);

create table if not exists rooms (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses (id) on delete cascade,
  name         text not null,
  slug         text not null,
  description  text,
  price        numeric(10, 2) not null default 0,
  capacity     integer not null default 1,
  featured     boolean not null default false,
  cover_image  text,
  created_at   timestamptz not null default now(),
  unique (business_id, slug)
);
create index if not exists rooms_business_id_idx on rooms (business_id);

create table if not exists room_images (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid not null references rooms (id) on delete cascade,
  image_url  text not null,
  position   integer not null default 0
);
create index if not exists room_images_room_id_idx on room_images (room_id);

create table if not exists amenities (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses (id) on delete cascade,
  name         text not null,
  icon         text
);
create index if not exists amenities_business_id_idx on amenities (business_id);

create table if not exists room_amenities (
  room_id     uuid not null references rooms (id) on delete cascade,
  amenity_id  uuid not null references amenities (id) on delete cascade,
  primary key (room_id, amenity_id)
);

create table if not exists bookings (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses (id) on delete cascade,
  room_id      uuid not null references rooms (id) on delete cascade,
  guest_name   text not null,
  email        text not null,
  phone        text,
  check_in     date not null,
  check_out    date not null,
  status       text not null default 'Pending'
                 check (status in ('Pending','Confirmed','Checked In','Checked Out','Cancelled')),
  created_at   timestamptz not null default now()
);
create index if not exists bookings_business_id_idx on bookings (business_id);
create index if not exists bookings_room_id_idx on bookings (room_id);

create table if not exists gallery (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references businesses (id) on delete cascade,
  image_url    text not null,
  category     text
);
create index if not exists gallery_business_id_idx on gallery (business_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Owner  = full CRUD on rows tracing to businesses.user_id = auth.uid()
-- Public = anonymous SELECT only, gated on the owning business being published
-- ---------------------------------------------------------------------------

alter table businesses     enable row level security;
alter table pages          enable row level security;
alter table page_sections  enable row level security;
alter table rooms          enable row level security;
alter table room_images    enable row level security;
alter table amenities      enable row level security;
alter table room_amenities enable row level security;
alter table bookings       enable row level security;
alter table gallery        enable row level security;

-- businesses --------------------------------------------------------------
create policy "businesses_owner_all" on businesses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "businesses_public_read" on businesses
  for select using (published = true);

-- pages -------------------------------------------------------------------
create policy "pages_owner_all" on pages
  for all using (business_id in (select id from businesses where user_id = auth.uid()))
  with check (business_id in (select id from businesses where user_id = auth.uid()));
create policy "pages_public_read" on pages
  for select using (
    published = true
    and business_id in (select id from businesses where published = true)
  );

-- page_sections -----------------------------------------------------------
create policy "page_sections_owner_all" on page_sections
  for all using (page_id in (
    select p.id from pages p
    join businesses b on b.id = p.business_id
    where b.user_id = auth.uid()))
  with check (page_id in (
    select p.id from pages p
    join businesses b on b.id = p.business_id
    where b.user_id = auth.uid()));
create policy "page_sections_public_read" on page_sections
  for select using (page_id in (
    select p.id from pages p
    join businesses b on b.id = p.business_id
    where p.published = true and b.published = true));

-- rooms -------------------------------------------------------------------
create policy "rooms_owner_all" on rooms
  for all using (business_id in (select id from businesses where user_id = auth.uid()))
  with check (business_id in (select id from businesses where user_id = auth.uid()));
create policy "rooms_public_read" on rooms
  for select using (business_id in (select id from businesses where published = true));

-- room_images -------------------------------------------------------------
create policy "room_images_owner_all" on room_images
  for all using (room_id in (
    select r.id from rooms r
    join businesses b on b.id = r.business_id
    where b.user_id = auth.uid()))
  with check (room_id in (
    select r.id from rooms r
    join businesses b on b.id = r.business_id
    where b.user_id = auth.uid()));
create policy "room_images_public_read" on room_images
  for select using (room_id in (
    select r.id from rooms r
    join businesses b on b.id = r.business_id
    where b.published = true));

-- amenities ---------------------------------------------------------------
create policy "amenities_owner_all" on amenities
  for all using (business_id in (select id from businesses where user_id = auth.uid()))
  with check (business_id in (select id from businesses where user_id = auth.uid()));
create policy "amenities_public_read" on amenities
  for select using (business_id in (select id from businesses where published = true));

-- room_amenities ----------------------------------------------------------
create policy "room_amenities_owner_all" on room_amenities
  for all using (room_id in (
    select r.id from rooms r
    join businesses b on b.id = r.business_id
    where b.user_id = auth.uid()))
  with check (room_id in (
    select r.id from rooms r
    join businesses b on b.id = r.business_id
    where b.user_id = auth.uid()));
create policy "room_amenities_public_read" on room_amenities
  for select using (room_id in (
    select r.id from rooms r
    join businesses b on b.id = r.business_id
    where b.published = true));

-- bookings ----------------------------------------------------------------
-- Owner reads/manages. Public may INSERT (booking inquiry) but not read.
create policy "bookings_owner_all" on bookings
  for all using (business_id in (select id from businesses where user_id = auth.uid()))
  with check (business_id in (select id from businesses where user_id = auth.uid()));
create policy "bookings_public_insert" on bookings
  for insert with check (
    status = 'Pending'
    and business_id in (select id from businesses where published = true)
    and room_id in (
      select r.id from rooms r
      join businesses b on b.id = r.business_id
      where b.published = true and r.business_id = bookings.business_id)
  );

-- gallery -----------------------------------------------------------------
create policy "gallery_owner_all" on gallery
  for all using (business_id in (select id from businesses where user_id = auth.uid()))
  with check (business_id in (select id from businesses where user_id = auth.uid()));
create policy "gallery_public_read" on gallery
  for select using (business_id in (select id from businesses where published = true));
