-- CrowRules Studios integration with the EXISTING CrowRules Supabase schema.
-- This is additive: it does not create duplicate studio tables or modify shared Auth settings.
-- Existing public catalogue tables: public.studio_projects, public.studio_production_areas,
-- public.studio_project_inquiries. Existing administrator registry: public.cr_admins.
-- Admin authorization is based on an active cr_admins row, not user-editable user_metadata.
-- No service_role or secret key is used by the browser.

-- Allow active CrowRules administrators to manage the shared studio catalogue.
drop policy if exists "studio_projects_crowrules_admin_manage" on public.studio_projects;
create policy "studio_projects_crowrules_admin_manage"
on public.studio_projects
for all
to authenticated
using (
  exists (
    select 1 from public.cr_admins a
    where a.user_id = (select auth.uid())
      and a.is_active = true
  )
)
with check (
  exists (
    select 1 from public.cr_admins a
    where a.user_id = (select auth.uid())
      and a.is_active = true
  )
);

-- Allow active CrowRules administrators to see project inquiries in the private console.
drop policy if exists "studio_project_inquiries_crowrules_admin_read" on public.studio_project_inquiries;
create policy "studio_project_inquiries_crowrules_admin_read"
on public.studio_project_inquiries
for select
to authenticated
using (
  exists (
    select 1 from public.cr_admins a
    where a.user_id = (select auth.uid())
      and a.is_active = true
  )
);

-- Explicit API grants; RLS remains the row-level security boundary.
grant select on public.studio_projects to anon, authenticated;
grant insert, update, delete on public.studio_projects to authenticated;
grant select, insert on public.studio_project_inquiries to anon, authenticated;
grant select on public.studio_project_inquiries to authenticated;

-- Public portfolio records continue to use the existing policy:
-- is_public = true AND status <> 'archived'. The website further filters to status='released'.
