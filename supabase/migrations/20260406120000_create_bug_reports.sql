create extension if not exists pgcrypto;

create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 120),
  body text not null check (char_length(trim(body)) between 10 and 4000),
  page_url text,
  locale text,
  theme text,
  user_agent text,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.bug_reports enable row level security;

create policy "Anyone can submit bug reports"
on public.bug_reports
for insert
to anon, authenticated
with check (true);
