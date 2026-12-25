begin;
create schema turno;
revoke all on schema turno from public;
create table turno.shifts (
 id uuid primary key default gen_random_uuid(),
 code text unique not null,
 title text not null, place text not null,
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 starts_at timestamptz not null, ends_at timestamptz not null,
 check(ends_at > starts_at)
);
create table turno.applications (
 id uuid primary key default gen_random_uuid(),
 shift_id uuid not null references turno.shifts,
 worker text not null,
 status text not null check(status in ('pending','confirmed','withdrawn','rejected','completed','paid')),
 created_at timestamptz not null default now(),
 unique(shift_id,worker)
);
create table turno.attendance (
 application_id uuid primary key references turno.applications,
 entry_at timestamptz, exit_at timestamptz, proximity_at timestamptz,
 check(exit_at is null or (entry_at is not null and exit_at>=entry_at))
);
create table turno.messages (
 id bigint generated always as identity primary key,
 application_id uuid not null references turno.applications,
 sender text not null check(sender in ('empresa','trabalhador')),
 body text not null check(length(body) between 1 and 500),
 sent_at timestamptz not null
);
create index messages_thread on turno.messages(application_id,id);
create table turno.offers (
 id text primary key, title varchar(80) not null, city varchar(50) not null,
 rate numeric not null check(rate>0 and rate<=9999),
 created_at timestamptz not null default now()
);
create table turno.requests (
 application_id uuid not null references turno.applications,
 request_key text not null,
 primary key(application_id,request_key)
);
-- Acesso exclusivo do servidor. Sem políticas para clientes da Data API.
do $$
declare t text;
begin
 foreach t in array array['shifts','applications','attendance','messages','offers','requests'] loop
 execute format('alter table turno.%I enable row level security',t);
 end loop;
end $$;
commit;
