-- Run this entire file in Supabase: SQL Editor > New query > Run.

create table if not exists public.storefront (
  id integer primary key check (id = 1),
  products jsonb not null default '[]'::jsonb,
  homepage jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.storefront enable row level security;

create policy "Anyone can read storefront"
on public.storefront for select using (true);

create policy "Signed-in admins can add storefront"
on public.storefront for insert to authenticated with check (true);

create policy "Signed-in admins can update storefront"
on public.storefront for update to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

create policy "Anyone can view product images"
on storage.objects for select using (bucket_id = 'product-images');

create policy "Signed-in admins can upload product images"
on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
