-- 7. Check-ins Table
create table public.check_ins (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  weight numeric not null,
  front_photo_url text,
  side_photo_url text,
  back_photo_url text,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.check_ins enable row level security;

create policy "Clients can manage their own check-ins" 
  on public.check_ins for all 
  using (auth.uid() = client_id);

create policy "Admins can view all check-ins" 
  on public.check_ins for select 
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));


-- 8. Storage Setup (for Progress Photos)
insert into storage.buckets (id, name, public) 
values ('progress-photos', 'progress-photos', true)
on conflict (id) do nothing;

create policy "Allow public read access on progress photos"
  on storage.objects for select
  using ( bucket_id = 'progress-photos' );

create policy "Allow authenticated users to upload progress photos"
  on storage.objects for insert
  with check ( bucket_id = 'progress-photos' and auth.role() = 'authenticated' );

create policy "Allow users to delete own progress photos"
  on storage.objects for delete
  using ( bucket_id = 'progress-photos' and auth.uid() = owner );
