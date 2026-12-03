-- CrowRules Studios Operations Center schema (review before applying).
-- Uses app_metadata for authorization. Never authorize with user_metadata.
create table if not exists public.studio_projects (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 slug text not null unique,
 category text not null default 'Film',
 logline text not null default '',
 synopsis text not null default '',
 status text not null default 'in_development' check (status in ('concept','in_development','pre_production','in_production','post_production','released','archived')),
 visibility text not null default 'private' check (visibility in ('private','public')),
 hero_image_url text,
 release_date date,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.studio_updates (
 id uuid primary key default gen_random_uuid(),
 project_id uuid references public.studio_projects(id) on delete set null,
 title text not null,
 body text not null,
 visibility text not null default 'private' check (visibility in ('private','public')),
 published_at timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists public.studio_gallery_assets (
 id uuid primary key default gen_random_uuid(),
 project_id uuid references public.studio_projects(id) on delete set null,
 title text not null,
 image_url text not null,
 alt_text text not null default '',
 sort_order integer not null default 0,
 visibility text not null default 'private' check (visibility in ('private','public')),
 created_at timestamptz not null default now()
);
create index if not exists studio_projects_status_idx on public.studio_projects(status);
create index if not exists studio_updates_project_idx on public.studio_updates(project_id);
create index if not exists studio_gallery_project_idx on public.studio_gallery_assets(project_id, sort_order);
alter table public.studio_projects enable row level security;
alter table public.studio_updates enable row level security;
alter table public.studio_gallery_assets enable row level security;
-- Public visitors see only records explicitly published as public.
drop policy if exists "Public can view published studio projects" on public.studio_projects;
create policy "Public can view published studio projects" on public.studio_projects for select to anon, authenticated using (visibility = 'public' and status = 'released');
drop policy if exists "Studio admins manage projects" on public.studio_projects;
create policy "Studio admins manage projects" on public.studio_projects for all to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'studio_role') = 'admin') with check ((select auth.jwt() -> 'app_metadata' ->> 'studio_role') = 'admin');
drop policy if exists "Public can view published studio updates" on public.studio_updates;
create policy "Public can view published studio updates" on public.studio_updates for select to anon, authenticated using (visibility = 'public');
drop policy if exists "Studio admins manage updates" on public.studio_updates;
create policy "Studio admins manage updates" on public.studio_updates for all to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'studio_role') = 'admin') with check ((select auth.jwt() -> 'app_metadata' ->> 'studio_role') = 'admin');
drop policy if exists "Public can view published gallery assets" on public.studio_gallery_assets;
create policy "Public can view published gallery assets" on public.studio_gallery_assets for select to anon, authenticated using (visibility = 'public');
drop policy if exists "Studio admins manage gallery assets" on public.studio_gallery_assets;
create policy "Studio admins manage gallery assets" on public.studio_gallery_assets for all to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'studio_role') = 'admin') with check ((select auth.jwt() -> 'app_metadata' ->> 'studio_role') = 'admin');
-- Grant only the operations used by the browser client; RLS remains authoritative.
grant select on public.studio_projects, public.studio_updates, public.studio_gallery_assets to anon;
grant select, insert, update, delete on public.studio_projects, public.studio_updates, public.studio_gallery_assets to authenticated;
