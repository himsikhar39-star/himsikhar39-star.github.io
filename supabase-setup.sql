-- HB STUDIO cloud project storage for Supabase
-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.hb_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null default 'My project',
  project_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.hb_projects enable row level security;

drop policy if exists "Users can read their own HB projects" on public.hb_projects;
create policy "Users can read their own HB projects"
on public.hb_projects for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can add their own HB projects" on public.hb_projects;
create policy "Users can add their own HB projects"
on public.hb_projects for insert
to authenticated
with check (auth.uid() = user_id);

grant select, insert on public.hb_projects to authenticated;
