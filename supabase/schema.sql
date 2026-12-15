-- PIGEON TECHIES NEWSROOM DATABASE

create extension if not exists pgcrypto;

-- Administrator profiles
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor'
    check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Secure administrator verification
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

create or replace function public.is_editor()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = (select auth.uid())
      and role in ('admin', 'editor')
  );
$$;

-- Users can only view their own profile
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile"
on public.profiles
for select
to authenticated
using (user_id = (select auth.uid()));

-- Articles
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null default '',
  cover_image text,
  category text not null default 'Technology',
  status text not null default 'draft'
    check (status in ('draft', 'published', 'scheduled')),
  author_id uuid references auth.users(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.articles enable row level security;

drop policy if exists "Public read published articles" on public.articles;
create policy "Public read published articles"
on public.articles
for select
to anon, authenticated
using (
  status = 'published'
  and published_at is not null
  and published_at <= now()
);

drop policy if exists "Editors read all articles" on public.articles;
create policy "Editors read all articles"
on public.articles
for select
to authenticated
using ((select public.is_editor()));

drop policy if exists "Editors create articles" on public.articles;
create policy "Editors create articles"
on public.articles
for insert
to authenticated
with check (
  (select public.is_editor())
  and author_id = (select auth.uid())
);

drop policy if exists "Editors update articles" on public.articles;
create policy "Editors update articles"
on public.articles
for update
to authenticated
using ((select public.is_editor()))
with check ((select public.is_editor()));

drop policy if exists "Admins delete articles" on public.articles;
create policy "Admins delete articles"
on public.articles
for delete
to authenticated
using ((select public.is_admin()));

-- Advertisements
create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text,
  target_url text,
  advertiser text,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'inactive')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.advertisements enable row level security;

drop policy if exists "Public read active advertisements" on public.advertisements;
create policy "Public read active advertisements"
on public.advertisements
for select
to anon, authenticated
using (
  status = 'active'
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at > now())
);

drop policy if exists "Editors manage advertisements" on public.advertisements;
create policy "Editors manage advertisements"
on public.advertisements
for all
to authenticated
using ((select public.is_editor()))
with check ((select public.is_editor()));

-- Public article images bucket
insert into storage.buckets (id, name, public)
values ('newsroom-media', 'newsroom-media', true)
on conflict (id) do nothing;

drop policy if exists "Public view newsroom media" on storage.objects;
create policy "Public view newsroom media"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'newsroom-media');

drop policy if exists "Editors upload newsroom media" on storage.objects;
create policy "Editors upload newsroom media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'newsroom-media'
  and (select public.is_editor())
);

drop policy if exists "Editors update newsroom media" on storage.objects;
create policy "Editors update newsroom media"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'newsroom-media'
  and (select public.is_editor())
)
with check (
  bucket_id = 'newsroom-media'
  and (select public.is_editor())
);

drop policy if exists "Admins delete newsroom media" on storage.objects;
create policy "Admins delete newsroom media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'newsroom-media'
  and (select public.is_admin())
);

-- Restrict table access to intended roles
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant select on public.advertisements to anon, authenticated;
grant insert, update, delete on public.advertisements to authenticated;
grant select on public.profiles to authenticated;

