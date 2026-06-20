-- ================================================================
-- TestiFlow — Complete Supabase SQL Migration
-- Run this in: Supabase Dashboard → SQL Editor → New query
-- ================================================================

-- 1. PROFILES TABLE
-- ================================================================
create table if not exists public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  full_name   text,
  role        text not null default 'student'
                check (role in ('student', 'contributor', 'recruiter', 'admin')),
  college     text,
  branch      text,
  year        int  check (year between 1 and 6),
  avatar_url  text,
  created_at  timestamptz default now()
);

alter table public.profiles enable row level security;

-- Users can read their own profile
create policy "users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Users can update their own profile
create policy "users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    'student'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. MATERIALS TABLE
-- ================================================================
create table if not exists public.materials (
  id           uuid default gen_random_uuid() primary key,
  title        text not null,
  description  text,
  type         text not null check (type in ('pdf', 'link', 'roadmap')),
  category     text not null check (category in ('company_paper', 'aptitude', 'domain', 'coding')),
  company      text,
  domain       text,
  year         int,
  difficulty   text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  file_path    text,
  external_url text,
  uploaded_by  uuid references public.profiles(id) on delete set null,
  is_approved  boolean not null default false,
  view_count   int not null default 0,
  created_at   timestamptz default now()
);

alter table public.materials enable row level security;

-- Anyone (including logged-out) can read approved materials
create policy "public reads approved materials"
  on public.materials for select
  using (is_approved = true);

-- Contributors and admins can insert
create policy "contributors can upload"
  on public.materials for insert
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('contributor', 'admin')
    )
  );

-- Contributors can edit their own uploads (not approve)
create policy "contributors edit own uploads"
  on public.materials for update
  using (uploaded_by = auth.uid())
  with check (is_approved = false); -- can't self-approve

-- Admins can do anything
create policy "admins full access materials"
  on public.materials for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 3. BOOKMARKS TABLE
-- ================================================================
create table if not exists public.bookmarks (
  id          uuid default gen_random_uuid() primary key,
  student_id  uuid references public.profiles(id) on delete cascade,
  material_id uuid references public.materials(id) on delete cascade,
  created_at  timestamptz default now(),
  unique (student_id, material_id)
);

alter table public.bookmarks enable row level security;

create policy "students manage own bookmarks"
  on public.bookmarks for all
  using (student_id = auth.uid());


-- 4. MATERIAL RATINGS TABLE
-- ================================================================
create table if not exists public.material_ratings (
  id          uuid default gen_random_uuid() primary key,
  student_id  uuid references public.profiles(id) on delete cascade,
  material_id uuid references public.materials(id) on delete cascade,
  rating      int not null check (rating between 1 and 5),
  unique (student_id, material_id)
);

alter table public.material_ratings enable row level security;

create policy "students manage own ratings"
  on public.material_ratings for all
  using (student_id = auth.uid());

create policy "anyone reads ratings"
  on public.material_ratings for select
  using (true);


-- 5. CONTRIBUTOR REQUESTS TABLE
-- ================================================================
create table if not exists public.contributor_requests (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references public.profiles(id) on delete cascade,
  reason      text not null,
  status      text not null default 'pending'
                check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at  timestamptz default now()
);

alter table public.contributor_requests enable row level security;

create policy "users manage own requests"
  on public.contributor_requests for all
  using (user_id = auth.uid());

create policy "admins manage all requests"
  on public.contributor_requests for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 6. STORAGE BUCKET
-- ================================================================
-- Run this separately if bucket doesn't exist yet
insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict do nothing;

-- Only contributors/admins can upload
create policy "contributors can upload files"
  on storage.objects for insert
  with check (
    bucket_id = 'materials' and
    exists (
      select 1 from public.profiles
      where id = auth.uid()
      and role in ('contributor', 'admin')
    )
  );

-- Authenticated users can read (signed URLs handle security)
create policy "authenticated users read files"
  on storage.objects for select
  using (
    bucket_id = 'materials' and
    auth.role() = 'authenticated'
  );


-- 7. MAKE YOURSELF ADMIN
-- ================================================================
-- After signing up, run this once with your user ID:
-- update public.profiles set role = 'admin' where id = 'YOUR_USER_UUID';
--
-- Find your UUID in: Supabase Dashboard → Authentication → Users
