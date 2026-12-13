-- Run once in the dedicated Supabase project. No public write/read policies.
create table if not exists public.portfolio_cms (
  id integer primary key check (id = 1),
  projects jsonb not null check (jsonb_typeof(projects) = 'array'),
  revision integer not null check (revision >= 1)
);
alter table public.portfolio_cms enable row level security;
revoke all on public.portfolio_cms from anon, authenticated;
grant select, insert, update on public.portfolio_cms to service_role;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media','portfolio-media',false,52428800,array['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
