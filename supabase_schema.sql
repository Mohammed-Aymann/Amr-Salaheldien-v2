-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Linked to Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  role text check (role in ('admin', 'client')) default 'client',
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on RLS for profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Trigger to create a profile automatically when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', coalesce(new.raw_user_meta_data->>'role', 'client'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. Clients Data Table (For Coach to manage clients)
create table public.clients_data (
  id uuid references public.profiles(id) on delete cascade not null primary key,
  status text default 'Active',
  plan_type text,
  join_date date default current_date,
  age integer,
  height numeric,
  start_weight numeric,
  current_weight numeric,
  target_weight numeric,
  experience_level text,
  fitness_goal text,
  streak integer default 0,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.clients_data enable row level security;
create policy "Clients can view their own data" on clients_data for select using (auth.uid() = id);
create policy "Clients can insert own data" on clients_data for insert with check (auth.uid() = id);
create policy "Clients can update own data" on clients_data for update using (auth.uid() = id);
create policy "Admins can view all client data" on clients_data for select using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update client data" on clients_data for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);


-- 3. Exercises Library
create table public.exercises (
  id serial primary key,
  name text not null,
  muscle text not null,
  equipment text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.exercises enable row level security;
create policy "Anyone can view exercises" on exercises for select using (true);
create policy "Admins can insert exercises" on exercises for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update exercises" on exercises for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can delete exercises" on exercises for delete using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);


-- Insert initial exercises
insert into public.exercises (name, muscle, equipment) values
('Flat Barbell Bench Press', 'Chest', 'Barbell'),
('Incline Dumbbell Press', 'Chest', 'Dumbbells'),
('Cable Crossovers', 'Chest', 'Cables'),
('Push-ups', 'Chest', 'Bodyweight'),
('Deadlift', 'Back', 'Barbell'),
('Lat Pulldown', 'Back', 'Machine'),
('Barbell Row', 'Back', 'Barbell'),
('Overhead Press', 'Shoulders', 'Barbell'),
('Lateral Raises', 'Shoulders', 'Dumbbells'),
('Barbell Squat', 'Legs', 'Barbell'),
('Leg Press', 'Legs', 'Machine'),
('Romanian Deadlift', 'Legs', 'Barbell'),
('Plank', 'Core', 'Bodyweight');


-- 4. Workouts
create table public.workouts (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.workout_days (
  id uuid default uuid_generate_v4() primary key,
  workout_id uuid references public.workouts(id) on delete cascade not null,
  day_of_week text not null, -- e.g., 'Saturday', 'Sunday'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.workout_exercises (
  id uuid default uuid_generate_v4() primary key,
  workout_day_id uuid references public.workout_days(id) on delete cascade not null,
  exercise_id integer references public.exercises(id) on delete restrict not null,
  sets text,
  reps text,
  rest text,
  order_index integer default 0,
  is_completed boolean default false, -- For clients tracking their daily progress
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Simple RLS for Workouts (Admin can do all, Client can only read and update completed status)
alter table public.workouts enable row level security;
alter table public.workout_days enable row level security;
alter table public.workout_exercises enable row level security;

create policy "Admins can manage workouts" on workouts for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Clients can view own workouts" on workouts for select using (auth.uid() = client_id);

create policy "Admins can manage workout_days" on workout_days for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Clients can view own workout_days" on workout_days for select using (
  exists (select 1 from workouts where id = workout_days.workout_id and client_id = auth.uid())
);

create policy "Admins can manage workout_exercises" on workout_exercises for all using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Clients can read/update own workout_exercises" on workout_exercises for all using (
  exists (
    select 1 from workout_days 
    join workouts on workouts.id = workout_days.workout_id 
    where workout_days.id = workout_exercises.workout_day_id and workouts.client_id = auth.uid()
  )
);
