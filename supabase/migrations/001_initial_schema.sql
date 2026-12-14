-- TPN initial database schema
-- Run in Supabase SQL Editor. Review and test policies before production.

create extension if not exists pgcrypto;

create type public.app_role as enum ('member', 'admin');
create type public.review_status as enum ('pending', 'approved', 'rejected');
create type public.member_status as enum ('pending', 'active', 'rejected', 'inactive');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  organization text,
  designation text,
  professional_area text check (professional_area in ('Transport','Logistics','Supply Chain','Fleet Management','Distribution','Other')),
  introduction text,
  photo_url text,
  role public.app_role not null default 'member',
  membership_status public.member_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  status public.review_status not null default 'pending',
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  company_name text not null,
  location text,
  deadline date,
  description text not null,
  application_info text,
  status public.review_status not null default 'pending',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null,
  summary text,
  content text not null,
  status public.review_status not null default 'pending',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gallery (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid references public.profiles(id) on delete set null,
  image_path text not null,
  caption text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending','resolved')),
  created_at timestamptz not null default now()
);

create table public.website_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create index profiles_status_idx on public.profiles(membership_status);
create index profiles_area_idx on public.profiles(professional_area);
create index jobs_status_published_idx on public.jobs(status, published_at desc);
create index articles_status_published_idx on public.articles(status, published_at desc);
create index gallery_published_idx on public.gallery(is_published, created_at desc);
create index support_status_idx on public.support_requests(status, created_at desc);

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

create or replace function public.is_active_member()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.membership_status = 'active'
  );
$$;

-- Users can create their own pending profile only. Role/status are fixed by trigger.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, organization, designation, professional_area, introduction)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'New Member'),
    new.email,
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'organization',
    new.raw_user_meta_data->>'designation',
    new.raw_user_meta_data->>'professional_area',
    new.raw_user_meta_data->>'introduction'
  );
  insert into public.membership_applications (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.membership_applications enable row level security;
alter table public.jobs enable row level security;
alter table public.articles enable row level security;
alter table public.gallery enable row level security;
alter table public.support_requests enable row level security;
alter table public.website_settings enable row level security;

create policy "Public can view active member directory" on public.profiles
for select to anon, authenticated
using (membership_status = 'active');

create policy "Members can view own profile" on public.profiles
for select to authenticated using (id = (select auth.uid()) or public.is_admin());

create policy "Members update own profile fields" on public.profiles
for update to authenticated
using (id = (select auth.uid()) and public.is_active_member())
with check (id = (select auth.uid()) and role = 'member' and membership_status = 'active');

create policy "Admins manage profiles" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Applicants view own application" on public.membership_applications
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "Admins manage applications" on public.membership_applications
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public view approved jobs" on public.jobs
for select to anon, authenticated using (status = 'approved');
create policy "Active members view own jobs" on public.jobs
for select to authenticated using (author_id = (select auth.uid()) and public.is_active_member());
create policy "Active members submit jobs" on public.jobs
for insert to authenticated with check (author_id = (select auth.uid()) and public.is_active_member() and status = 'pending');
create policy "Authors update own pending jobs" on public.jobs
for update to authenticated using (author_id = (select auth.uid()) and status = 'pending')
with check (author_id = (select auth.uid()) and status = 'pending');
create policy "Admins manage jobs" on public.jobs
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public view approved articles" on public.articles
for select to anon, authenticated using (status = 'approved');
create policy "Active members view own articles" on public.articles
for select to authenticated using (author_id = (select auth.uid()) and public.is_active_member());
create policy "Active members submit articles" on public.articles
for insert to authenticated with check (author_id = (select auth.uid()) and public.is_active_member() and status = 'pending');
create policy "Authors update own pending articles" on public.articles
for update to authenticated using (author_id = (select auth.uid()) and status = 'pending')
with check (author_id = (select auth.uid()) and status = 'pending');
create policy "Admins manage articles" on public.articles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public view published gallery" on public.gallery
for select to anon, authenticated using (is_published = true);
create policy "Admins manage gallery" on public.gallery
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can submit support request" on public.support_requests
for insert to anon, authenticated with check (true);
create policy "Users view own support requests" on public.support_requests
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "Admins manage support" on public.support_requests
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Public view website settings" on public.website_settings
for select to anon, authenticated using (true);
create policy "Admins manage website settings" on public.website_settings
for all to authenticated using (public.is_admin()) with check (public.is_admin());


-- Storage buckets: public read for published media, authenticated uploads scoped by role.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-photos', 'profile-photos', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('gallery-images', 'gallery-images', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view profile photos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'profile-photos');

create policy "Members upload own profile photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Admins manage profile photos"
on storage.objects for all to authenticated
using (bucket_id = 'profile-photos' and public.is_admin())
with check (bucket_id = 'profile-photos' and public.is_admin());

create policy "Public can view gallery images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'gallery-images');

create policy "Admins manage gallery images"
on storage.objects for all to authenticated
using (bucket_id = 'gallery-images' and public.is_admin())
with check (bucket_id = 'gallery-images' and public.is_admin());
