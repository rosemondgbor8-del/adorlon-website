-- a.Dorlon private Research Desk schema
-- Run only in a NEW Supabase project after reviewing the project settings.
-- This creates private tables; it does not create a public website admin panel.
-- Do not commit Supabase keys, passwords, private evidence or personal data to GitHub.

create extension if not exists pgcrypto;

create table if not exists public.research_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','researcher','verifier','editor','reader')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_research_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.research_members m
    where m.user_id = auth.uid() and m.active = true
  );
$$;

create or replace function public.has_research_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.research_members m
    where m.user_id = auth.uid()
      and m.active = true
      and (m.role = 'admin' or m.role = any(allowed_roles))
  );
$$;

create table if not exists public.research_sources (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  publisher text,
  source_type text,
  official_url text not null,
  geography text[] not null default '{}',
  topics text[] not null default '{}',
  primary_or_secondary text check (primary_or_secondary in ('primary','institutional','scholarly','industry','secondary','lead_only')),
  access_method text,
  update_frequency text,
  reuse_terms text,
  limitations text,
  source_status text not null default 'candidate' check (source_status in ('candidate','approved','restricted','retired')),
  last_checked_at timestamptz,
  checked_by uuid references auth.users(id),
  notes text,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_projects (
  id uuid primary key default gen_random_uuid(),
  project_code text unique,
  title text not null,
  division text not null check (division in ('intelligence','impact','partnerships')),
  geography text,
  topic text,
  research_question text not null,
  purpose text,
  intended_audience text,
  scope_in text,
  scope_out text,
  methodology text,
  risks_limitations text,
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  status text not null default 'new' check (status in ('new','scoping','researching','verification','editorial_review','approved','published','monitoring','paused','rejected','archived')),
  owner_id uuid references auth.users(id),
  verifier_id uuid references auth.users(id),
  editor_id uuid references auth.users(id),
  target_date date,
  next_review_date date,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_evidence (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.research_projects(id) on delete cascade,
  source_id uuid not null references public.research_sources(id),
  claim text not null,
  claim_type text not null default 'fact' check (claim_type in ('fact','statistic','interpretation','estimate','recommendation','quote')),
  source_title text,
  source_url text not null,
  publisher text,
  publication_date date,
  accessed_at timestamptz not null default now(),
  source_location text,
  methodology_definition text,
  geography text,
  time_period text,
  verification_status text not null default 'unreviewed' check (verification_status in ('unreviewed','checked','corroborated','disputed','outdated','unusable')),
  verification_method text,
  corroboration_notes text,
  limitations text,
  reuse_notes text,
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.research_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.research_projects(id) on delete cascade,
  evidence_id uuid references public.research_evidence(id) on delete cascade,
  review_type text not null check (review_type in ('verification','editorial','freshness','publication_approval')),
  decision text not null check (decision in ('approved','changes_required','rejected','still_current','update_required','archive')),
  rationale text not null,
  reviewer_id uuid not null default auth.uid() references auth.users(id),
  reviewed_at timestamptz not null default now()
);

create table if not exists public.research_publications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.research_projects(id),
  slug text unique not null,
  public_title text not null,
  public_summary text not null,
  public_payload jsonb not null default '{}'::jsonb,
  publication_status text not null default 'draft' check (publication_status in ('draft','approved','published','under_review','archived')),
  editor_approved_by uuid references auth.users(id),
  editor_approved_at timestamptz,
  published_at timestamptz,
  last_reviewed_at timestamptz,
  next_review_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['research_sources','research_projects','research_evidence','research_publications'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

alter table public.research_members enable row level security;
alter table public.research_sources enable row level security;
alter table public.research_projects enable row level security;
alter table public.research_evidence enable row level security;
alter table public.research_reviews enable row level security;
alter table public.research_publications enable row level security;

-- No anonymous/public policies are created. Only active, authorised members can read.
create policy "members read own membership" on public.research_members
for select to authenticated using (user_id = auth.uid() or public.has_research_role(array['admin']));

create policy "admins manage memberships" on public.research_members
for all to authenticated
using (public.has_research_role(array['admin']))
with check (public.has_research_role(array['admin']));

create policy "members read sources" on public.research_sources
for select to authenticated using (public.is_research_member());
create policy "research roles manage sources" on public.research_sources
for all to authenticated
using (public.has_research_role(array['researcher','verifier']))
with check (public.has_research_role(array['researcher','verifier']));

create policy "members read projects" on public.research_projects
for select to authenticated using (public.is_research_member());
create policy "research roles create projects" on public.research_projects
for insert to authenticated
with check (public.has_research_role(array['researcher']));
create policy "research roles update projects" on public.research_projects
for update to authenticated
using (public.has_research_role(array['researcher','verifier','editor']))
with check (public.has_research_role(array['researcher','verifier','editor']));

create policy "members read evidence" on public.research_evidence
for select to authenticated using (public.is_research_member());
create policy "researchers manage evidence" on public.research_evidence
for all to authenticated
using (public.has_research_role(array['researcher','verifier']))
with check (public.has_research_role(array['researcher','verifier']));

create policy "members read reviews" on public.research_reviews
for select to authenticated using (public.is_research_member());
create policy "review roles add reviews" on public.research_reviews
for insert to authenticated
with check (public.has_research_role(array['verifier','editor']));
create policy "admins manage reviews" on public.research_reviews
for all to authenticated
using (public.has_research_role(array['admin']))
with check (public.has_research_role(array['admin']));

create policy "members read publication queue" on public.research_publications
for select to authenticated using (public.is_research_member());
create policy "editors manage publication queue" on public.research_publications
for all to authenticated
using (public.has_research_role(array['editor']))
with check (public.has_research_role(array['editor']));

-- IMPORTANT:
-- Do not create anon SELECT policies on these tables.
-- The public Discovery Hub should receive only an explicitly exported,
-- editor-approved publication record, never direct access to this private schema.
