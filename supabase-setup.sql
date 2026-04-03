-- Run this in your Supabase SQL Editor

create table expenses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  amount numeric not null,
  category text not null,
  date date not null,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table expenses enable row level security;

-- Users can only see their own expenses
create policy "Users can view own expenses"
  on expenses for select
  using (auth.uid() = user_id);

-- Users can insert their own expenses
create policy "Users can insert own expenses"
  on expenses for insert
  with check (auth.uid() = user_id);

-- Users can update their own expenses
create policy "Users can update own expenses"
  on expenses for update
  using (auth.uid() = user_id);

-- Users can delete their own expenses
create policy "Users can delete own expenses"
  on expenses for delete
  using (auth.uid() = user_id);
