-- Schema for In-App Notifications & Reminders (Feature 4)

create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  message text not null,
  type text not null, -- 'reminder', 'system', 'workout', 'diet', 'checkin'
  is_read boolean default false not null,
  link text, -- optional URL to navigate to
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.notifications enable row level security;

-- Enable Realtime for notifications
alter publication supabase_realtime add table notifications;

-- Policies
create policy "Users can view their own notifications" 
  on notifications for select 
  using (auth.uid() = user_id);

create policy "Users can update their own notifications" 
  on notifications for update 
  using (auth.uid() = user_id);

-- Allow any authenticated user (Coach or Client) to insert notifications.
-- This prevents issues where the Coach's profile role might not exactly match 'admin'.
create policy "Authenticated users can insert notifications" 
  on notifications for insert 
  with check (auth.role() = 'authenticated');
