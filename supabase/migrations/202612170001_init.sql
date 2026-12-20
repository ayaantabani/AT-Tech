-- AT Tech portfolio backend schema
-- Run in the Supabase SQL editor (or with the Supabase CLI).
--
-- Security model
--   * Public writes (contact, page views, downloads) go through the Vercel API
--     using the service-role key. The browser never talks to these tables.
--   * Anonymous clients get no table access at all.
--   * Signed-in admins can read/manage rows only if they are listed in
--     admin_users (enforced by RLS as defence in depth; the API also checks).

create extension if not exists pgcrypto;

-- 1. Authorized admins -------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  display_name text,
  created_at timestamptz not null default now()
);

-- 2. Contact messages --------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (char_length(email) <= 254),
  subject text not null check (char_length(subject) between 3 and 120),
  message text not null check (char_length(message) between 20 and 2000),
  project_type text check (project_type is null or char_length(project_type) <= 80),
  budget text check (budget is null or char_length(budget) <= 80),
  email_status text not null default 'pending'
    check (email_status in ('pending', 'sent', 'failed')),
  email_error text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);
create index if not exists contact_messages_unread_idx
  on public.contact_messages (is_read) where is_read = false;
create index if not exists contact_messages_email_status_idx
  on public.contact_messages (email_status);

-- 3. Project downloads -------------------------------------------------------
create table if not exists public.project_downloads (
  id bigint generated always as identity primary key,
  project_slug text not null
    check (project_slug in ('earthscape', 'physiolens', 'karnel-travel-guide', 'plantpal')),
  project_name text not null check (char_length(project_name) <= 100),
  -- Only 'initiated' is technically knowable from a click; the file itself is
  -- served by GitHub and its completion cannot be observed here.
  status text not null default 'initiated' check (status in ('initiated', 'failed')),
  session_id text check (session_id is null or char_length(session_id) <= 64),
  created_at timestamptz not null default now()
);

create index if not exists project_downloads_created_at_idx
  on public.project_downloads (created_at desc);
create index if not exists project_downloads_project_idx
  on public.project_downloads (project_slug, created_at desc);

-- 4. Page views --------------------------------------------------------------
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) between 1 and 300),
  project_slug text check (project_slug is null or project_slug ~ '^[a-z0-9-]{1,80}$'),
  session_id text check (session_id is null or char_length(session_id) <= 64),
  created_at timestamptz not null default now()
);

create index if not exists page_views_created_at_idx
  on public.page_views (created_at desc);
create index if not exists page_views_path_idx on public.page_views (path);
create index if not exists page_views_project_idx
  on public.page_views (project_slug) where project_slug is not null;

-- 5. Row Level Security ------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.contact_messages enable row level security;
alter table public.project_downloads enable row level security;
alter table public.page_views enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- admin_users: an admin may see their own mapping only.
drop policy if exists "Admins can read their own mapping" on public.admin_users;
create policy "Admins can read their own mapping"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

-- contact_messages: admin-only management.
drop policy if exists "Admins can read messages" on public.contact_messages;
create policy "Admins can read messages"
  on public.contact_messages for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update messages" on public.contact_messages;
create policy "Admins can update messages"
  on public.contact_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete messages" on public.contact_messages;
create policy "Admins can delete messages"
  on public.contact_messages for delete to authenticated
  using (public.is_admin());

-- downloads: read-only for admins.
drop policy if exists "Admins can read downloads" on public.project_downloads;
create policy "Admins can read downloads"
  on public.project_downloads for select to authenticated
  using (public.is_admin());

-- page views: read-only for admins.
drop policy if exists "Admins can read page views" on public.page_views;
create policy "Admins can read page views"
  on public.page_views for select to authenticated
  using (public.is_admin());

-- 6. Table privileges --------------------------------------------------------
-- Anonymous visitors have no direct access. The API inserts with the service
-- role, which bypasses RLS by design.
revoke all on public.admin_users from public;
revoke all on public.contact_messages from public;
revoke all on public.project_downloads from public;
revoke all on public.page_views from public;

revoke all on public.admin_users from anon;
revoke all on public.contact_messages from anon;
revoke all on public.project_downloads from anon;
revoke all on public.page_views from anon;

grant select on public.admin_users to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant select on public.project_downloads to authenticated;
grant select on public.page_views to authenticated;
