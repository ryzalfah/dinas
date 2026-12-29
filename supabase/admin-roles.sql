-- Run this once in the Supabase SQL Editor to let both admin roles manage
-- destinations, visitor counts, and destination images.

drop policy if exists "Admins can view all destinations"
  on public.destinations;
create policy "Admins can view all destinations"
on public.destinations
for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can insert destinations"
  on public.destinations;
create policy "Admins can insert destinations"
on public.destinations
for insert
to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can update destinations"
  on public.destinations;
create policy "Admins can update destinations"
on public.destinations
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can delete destinations"
  on public.destinations;
create policy "Admins can delete destinations"
on public.destinations
for delete
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can insert visitor counts"
  on public.visitor_counts;
create policy "Admins can insert visitor counts"
on public.visitor_counts
for insert
to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can update visitor counts"
  on public.visitor_counts;
create policy "Admins can update visitor counts"
on public.visitor_counts
for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'))
with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin'));

drop policy if exists "Admins can upload destination images"
  on storage.objects;
create policy "Admins can upload destination images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
);

drop policy if exists "Admins can update destination images"
  on storage.objects;
create policy "Admins can update destination images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
)
with check (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
);

drop policy if exists "Admins can delete destination images"
  on storage.objects;
create policy "Admins can delete destination images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'destination-images'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'super_admin')
);
