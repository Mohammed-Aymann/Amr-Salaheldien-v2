-- 5. Diets Table
create table public.diets (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  calories integer not null default 2000,
  protein integer not null default 150,
  carbs integer not null default 200,
  fats integer not null default 60,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Diet Meals Table
create table public.diet_meals (
  id uuid default uuid_generate_v4() primary key,
  diet_id uuid references public.diets(id) on delete cascade not null,
  name text not null, -- e.g. Breakfast
  time text, -- e.g. 08:00 AM
  items text[] not null default '{}', -- array of food items
  calories integer default 0,
  protein integer default 0,
  carbs integer default 0,
  fats integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.diets enable row level security;
alter table public.diet_meals enable row level security;

create policy "Admins can manage diets" on diets for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Clients can view own diets" on diets for select using (auth.uid() = client_id);

create policy "Admins can manage diet_meals" on diet_meals for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Clients can view own diet_meals" on diet_meals for select using (
  exists (select 1 from diets where id = diet_meals.diet_id and client_id = auth.uid())
);
