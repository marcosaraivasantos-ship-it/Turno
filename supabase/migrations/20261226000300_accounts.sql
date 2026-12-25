create table public.turno_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 kind text not null check (kind in ('empresa','trabalhador')),
 display_name text not null check (length(btrim(display_name)) between 2 and 80),
 created_at timestamptz not null default now()
);
create table public.turno_jobs (
 id uuid primary key default gen_random_uuid(),
 company_id uuid not null default auth.uid() references public.turno_profiles(id) on delete cascade,
 company_name text not null,
 title text not null check(length(btrim(title)) between 2 and 80),
 city text not null check(length(btrim(city)) between 2 and 50),
 rate numeric(6,2) not null check(rate>0 and rate<=9999),
 created_at timestamptz not null default now()
);
create index turno_company_jobs on public.turno_jobs(company_id,created_at desc);
create table public.turno_candidates (
 job_id uuid references public.turno_jobs(id) on delete cascade,
 worker_id uuid default auth.uid() references public.turno_profiles(id) on delete cascade,
 worker_name text not null,
 created_at timestamptz not null default now(),
 primary key(job_id,worker_id)
);
create index turno_worker_jobs on public.turno_candidates(worker_id);
alter table public.turno_profiles enable row level security;
alter table public.turno_jobs enable row level security;
alter table public.turno_candidates enable row level security;
revoke all on public.turno_profiles,public.turno_jobs,public.turno_candidates from public,anon,authenticated;
grant select on public.turno_profiles,public.turno_jobs,public.turno_candidates to authenticated;
grant insert(id,kind,display_name) on public.turno_profiles to authenticated;
grant insert(title,city,rate,company_name) on public.turno_jobs to authenticated;
grant insert(job_id,worker_name) on public.turno_candidates to authenticated;

create policy own_profile on public.turno_profiles for select to authenticated using (id=(select auth.uid()));
create policy register_once on public.turno_profiles for insert to authenticated
 with check (id=(select auth.uid()) and (select auth.jwt()->>'email') <> '' and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy see_jobs on public.turno_jobs for select to authenticated using (
 company_id=(select auth.uid()) or exists(select 1 from public.turno_profiles where id=(select auth.uid()) and kind='trabalhador')
);
create policy publish_jobs on public.turno_jobs for insert to authenticated with check (
 company_id=(select auth.uid()) and exists(select 1 from public.turno_profiles where id=(select auth.uid()) and kind='empresa' and display_name=company_name)
);
create policy see_candidates on public.turno_candidates for select to authenticated using (
 worker_id=(select auth.uid()) or exists(select 1 from public.turno_jobs j where j.id=job_id and j.company_id=(select auth.uid()))
);
create policy apply_once on public.turno_candidates for insert to authenticated with check (
 worker_id=(select auth.uid()) and exists(select 1 from public.turno_profiles where id=(select auth.uid()) and kind='trabalhador' and display_name=worker_name)
);
