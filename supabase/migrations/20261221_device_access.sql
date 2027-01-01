-- PIGEON TECHIES DEVICE ACCESS PORTAL
create extension if not exists pgcrypto;

create table if not exists public.device_access_links (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references auth.users(id) on delete cascade,
    token_hash text not null unique,
    requested_permissions text[] not null default array['location']::text[],
    expires_at timestamptz not null,
    used_at timestamptz,
    revoked_at timestamptz,
    created_at timestamptz not null default now()
);

create table if not exists public.device_access_sessions (
    id uuid primary key default gen_random_uuid(),
    link_id uuid not null references public.device_access_links(id) on delete cascade,
    session_token_hash text not null unique,
    device_label text,
    browser_info text,
    status text not null default 'pending'
        check (status in ('pending','approved','denied','revoked')),
    location_consent boolean not null default false,
    camera_consent boolean not null default false,
    microphone_consent boolean not null default false,
    latitude double precision,
    longitude double precision,
    location_accuracy double precision,
    location_updated_at timestamptz,
    created_at timestamptz not null default now(),
    approved_at timestamptz
);

create index if not exists device_access_links_owner_idx
    on public.device_access_links(owner_id, created_at desc);

create index if not exists device_access_sessions_link_idx
    on public.device_access_sessions(link_id, created_at desc);

alter table public.device_access_links enable row level security;
alter table public.device_access_sessions enable row level security;

-- Owners can inspect their own links.
drop policy if exists "Owners read device access links"
    on public.device_access_links;

create policy "Owners read device access links"
on public.device_access_links
for select
to authenticated
using (owner_id = (select auth.uid()));

-- Owners can inspect sessions belonging to their links.
drop policy if exists "Owners read device access sessions"
    on public.device_access_sessions;

create policy "Owners read device access sessions"
on public.device_access_sessions
for select
to authenticated
using (
    exists (
        select 1
        from public.device_access_links l
        where l.id = link_id
        and l.owner_id = (select auth.uid())
    )
);

-- No direct public inserts or updates.
-- Privileged mutations will go through the authenticated Cloudflare Worker.

revoke all on public.device_access_links from anon, authenticated;
revoke all on public.device_access_sessions from anon, authenticated;

grant select on public.device_access_links to authenticated;
grant select on public.device_access_sessions to authenticated;
