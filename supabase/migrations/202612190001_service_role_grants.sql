-- Grants the minimum database privileges the server-side service role needs.
--
-- The service role is used only by the Vercel API (never by the browser), so it
-- bypasses RLS by design. It still needs explicit table and sequence privileges:
-- the initial migration granted read/manage access to authenticated admins and
-- revoked public access, but left service_role with only TRUNCATE/REFERENCES/
-- TRIGGER/MAINTAIN.
--
-- Do not grant anything here to anon or authenticated.
-- RLS stays enabled and no policy is changed.

-- Tables ---------------------------------------------------------------------
grant select on public.admin_users to service_role;

grant select, insert, update, delete on public.contact_messages to service_role;

grant select, insert on public.project_downloads to service_role;

grant select, insert on public.page_views to service_role;

-- Identity sequences used by the inserts above --------------------------------
grant usage, select on sequence public.page_views_id_seq to service_role;
grant usage, select on sequence public.project_downloads_id_seq to service_role;
