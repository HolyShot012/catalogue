-- Đại Lộc Phát catalogue: initial schema.
-- Run once in the Supabase SQL editor (or with `supabase db push`).
-- Only the backend talks to these tables, using the service-role key on the
-- server. Row level security is on with no policies, so the public (anon) key
-- can read or change nothing.

-- ---------------------------------------------------------------- catalogue
create table public.categories (
  id          smallint generated always as identity primary key,
  name        text not null unique check (length(name) between 1 and 100),
  slug        text not null unique,
  sort_order  smallint not null default 0
);

create table public.products (
  id           bigint generated always as identity primary key,
  category_id  smallint references public.categories(id) on delete restrict,
  name         text not null check (length(name) between 1 and 200),
  slug         text not null unique,
  description  text not null default '' check (length(description) <= 10000),
  featured     boolean not null default false,
  published    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);
create index products_featured_idx on public.products (featured) where featured;

-- One row per photo. The file lives in the Storage bucket "product-images";
-- position 0 is the cover photo. The same file may be used by several products.
create table public.product_images (
  id            bigint generated always as identity primary key,
  product_id    bigint not null references public.products(id) on delete cascade,
  storage_path  text not null check (length(storage_path) between 1 and 300),
  alt_text      text,
  position      smallint not null default 0 check (position >= 0),
  constraint product_images_product_path_key unique (product_id, storage_path),
  -- Deferrable so positions can be shifted in one statement.
  constraint product_images_product_position_key unique (product_id, position) deferrable initially immediate
);
create index product_images_storage_path_idx on public.product_images (storage_path);

-- Which engine models a part fits (filled in later).
create table public.engine_models (
  id     int generated always as identity primary key,
  brand  text not null check (length(brand) between 1 and 100),
  model  text not null check (length(model) between 1 and 100),
  unique (brand, model)
);

create table public.product_engines (
  product_id       bigint not null references public.products(id) on delete cascade,
  engine_model_id  int    not null references public.engine_models(id) on delete cascade,
  primary key (product_id, engine_model_id)
);
create index product_engines_engine_model_id_idx on public.product_engines (engine_model_id);

-- ---------------------------------------------------------------- admin
create table public.admin_users (
  id             uuid primary key default gen_random_uuid(),
  username       text not null unique check (username ~ '^[a-z0-9._-]{3,50}$'),
  display_name   text not null check (length(display_name) between 1 and 100),
  password_hash  text not null,              -- scrypt$<salt>$<hash>, never the password
  created_at     timestamptz not null default now()
);

create table public.admin_sessions (
  token_hash     text primary key,           -- SHA-256 of the cookie value, never the token itself
  admin_user_id  uuid not null references public.admin_users(id) on delete cascade,
  expires_at     timestamptz not null
);
create index admin_sessions_admin_user_id_idx on public.admin_sessions (admin_user_id);
create index admin_sessions_expires_at_idx on public.admin_sessions (expires_at);

-- ---------------------------------------------------------------- website
create table public.contact_messages (
  id          bigint generated always as identity primary key,
  name        text not null check (length(name) between 1 and 100),
  email       text check (length(email) <= 200),
  phone       text check (length(phone) <= 30),
  message     text not null check (length(message) between 1 and 2000),
  created_at  timestamptz not null default now(),
  read_at     timestamptz,
  check (email is not null or phone is not null)
);
create index contact_messages_created_at_idx on public.contact_messages (created_at desc);

-- ---------------------------------------------------------------- helpers
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Make a photo the product's cover: existing photos move one place down.
create function public.add_cover_image(p_product_id bigint, p_storage_path text)
returns void language sql set search_path = '' as $$
  update public.product_images set position = position + 1 where product_id = p_product_id;
  insert into public.product_images (product_id, storage_path, position)
  values (p_product_id, p_storage_path, 0);
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.add_cover_image(bigint, text) from public, anon, authenticated;
grant execute on function public.add_cover_image(bigint, text) to service_role;

-- ---------------------------------------------------------------- security
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_images   enable row level security;
alter table public.engine_models    enable row level security;
alter table public.product_engines  enable row level security;
alter table public.admin_users      enable row level security;
alter table public.admin_sessions   enable row level security;
alter table public.contact_messages enable row level security;

-- Photos: public to read (the website shows them), only the backend may write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
on conflict (id) do nothing;
