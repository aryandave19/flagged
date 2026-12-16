-- Flagged database. Every table has Row Level Security (RLS) turned on.
-- "anon" is a visitor. "authenticated" is a logged-in user.
-- auth.uid() is the id of the logged-in user.

-- ---------- Tables ----------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) <= 80),
  created_at timestamptz not null default now()
);

create table public.checks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  message text not null check (char_length(message) between 1 and 5000),
  domain text check (char_length(domain) <= 253),
  score integer not null check (score between 0 and 100),
  result text not null check (result in ('high', 'careful', 'none')),
  reasons jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create index checks_user_id_index on public.checks (user_id);

create table public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  domain text not null check (char_length(domain) <= 253 and domain ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  scam_type text not null check (scam_type in ('bank', 'job', 'shopping', 'prize', 'loan', 'investment', 'other')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (user_id, domain)
);

create table public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) <= 254 and email like '%_@_%'),
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- ---------- Permissions: what each kind of user may try ----------

revoke all on public.profiles, public.checks, public.reports, public.contact_messages from anon, authenticated;

grant select, update (full_name) on public.profiles to authenticated;
grant select, delete, insert (message, domain, score, result, reasons) on public.checks to authenticated;
-- Users cannot send "status", so every new report starts as 'pending'.
grant select, insert (domain, scam_type) on public.reports to authenticated;
grant insert (name, email, message) on public.contact_messages to anon, authenticated;

-- ---------- Row Level Security: which rows they may touch ----------

alter table public.profiles enable row level security;
alter table public.checks enable row level security;
alter table public.reports enable row level security;
alter table public.contact_messages enable row level security;

create policy "Read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Read own checks" on public.checks
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own checks" on public.checks
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Delete own checks" on public.checks
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Read own reports" on public.reports
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own pending reports" on public.reports
  for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending');

-- Anyone may send a message. Nobody can read them through the website.
create policy "Anyone can send a message" on public.contact_messages
  for insert to anon, authenticated with check (true);

-- ---------- Functions ----------

-- Creates a profile whenever somebody signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80));
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The only public view of reports: three columns, approved rows only.
-- "security definer" lets it read the private table on the visitor's behalf.
create function public.get_public_reports()
returns table (domain text, scam_type text, reported_on date)
language sql
stable
security definer
set search_path = ''
as $$
  select r.domain, r.scam_type, r.created_at::date
  from public.reports as r
  where r.status = 'approved'
  order by r.created_at desc
  limit 100;
$$;

revoke execute on function public.get_public_reports() from public;
grant execute on function public.get_public_reports() to anon, authenticated;
