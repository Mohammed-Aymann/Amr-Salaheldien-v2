-- Schema for Live Workout Tracker (Feature 2)

create table public.workout_logs (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  workout_exercise_id uuid references public.workout_exercises(id) on delete cascade not null,
  date date default current_date not null,
  set_number integer not null,
  reps_completed integer not null,
  weight_used numeric,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Unique constraint so we can upsert easily by date, exercise, and set number
alter table public.workout_logs 
  add constraint unique_workout_log_set 
  unique (client_id, workout_exercise_id, date, set_number);

-- Enable RLS
alter table public.workout_logs enable row level security;

-- Policies
create policy "Clients can manage their own workout logs" 
  on workout_logs for all 
  using (auth.uid() = client_id);

create policy "Admins can view all workout logs" 
  on workout_logs for select 
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
