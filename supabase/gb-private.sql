-- Run in the portfolio Supabase project (not the GB System production project).
-- This isolated bucket is not read or signed by the public CMS API.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-private','portfolio-private',false,10485760,array['application/json','image/webp','image/png','image/jpeg','image/gif','image/avif'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
-- Do not create anon/authenticated read policies for this bucket.
