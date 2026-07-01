-- Base schema for the Yoga-Kayet admin prototype.
--
-- Design constraint: editing a group/member must never retroactively change a
-- past month's numbers. `member`, `group`, and `group_membership` reflect
-- *current* state only. `member_month_subscription` is written once at
-- month-finalize time and denormalizes the values that must survive later
-- edits (member name, group label, unit price) — nothing else reads through
-- current state for historical months.
--
-- RLS is enabled with no policies (default-deny) on every table. The app only
-- ever talks to Supabase using the service role key, and only from
-- server-side code — the anon key is never shipped to the browser, so there
-- are no Supabase Auth users for policies to key off. Default-deny RLS is a
-- safety net in case the key setup is ever misconfigured.

create extension if not exists "pgcrypto";

create table instructor (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table instructor enable row level security;

create table member (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  notes text,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);
alter table member enable row level security;

create table "group" (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6), -- 0=Sunday .. 6=Saturday
  time time not null,
  instructor_id uuid not null references instructor (id),
  label text not null,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now()
);
alter table "group" enable row level security;

create table group_membership (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references "group" (id),
  member_id uuid not null references member (id),
  joined_at date not null,
  cancelled_at date,
  created_at timestamptz not null default now()
);
create index group_membership_group_member_idx on group_membership (group_id, member_id);
alter table group_membership enable row level security;

create table month_config (
  id uuid primary key default gen_random_uuid(),
  year smallint not null,
  month smallint not null check (month between 1 and 12),
  unit_price numeric(10, 2) not null,
  status text not null default 'draft' check (status in ('draft', 'finalized')),
  finalized_at timestamptz,
  created_at timestamptz not null default now(),
  unique (year, month)
);
alter table month_config enable row level security;

create table closure_day (
  id uuid primary key default gen_random_uuid(),
  month_config_id uuid not null references month_config (id),
  date date not null,
  reason text,
  created_at timestamptz not null default now(),
  unique (month_config_id, date)
);
alter table closure_day enable row level security;

create table member_month_subscription (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member (id),
  group_id uuid not null references "group" (id),
  month_config_id uuid not null references month_config (id),
  member_name_snapshot text not null,
  group_label_snapshot text not null,
  unit_price_snapshot numeric(10, 2) not null,
  session_count smallint not null,
  base_cost numeric(10, 2) not null,
  pre_month_deduction numeric(10, 2) not null default 0,
  carry_over_credit numeric(10, 2) not null default 0,
  final_cost numeric(10, 2) not null,
  paid boolean not null default false,
  paid_method text check (paid_method in ('transfer', 'cash')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (member_id, group_id, month_config_id)
);
create index member_month_subscription_month_group_idx on member_month_subscription (month_config_id, group_id);
create index member_month_subscription_paid_idx on member_month_subscription (paid);
alter table member_month_subscription enable row level security;

create table pre_month_absence (
  id uuid primary key default gen_random_uuid(),
  member_month_subscription_id uuid not null references member_month_subscription (id),
  session_date date not null,
  reported_at timestamptz not null default now(),
  note text
);
alter table pre_month_absence enable row level security;

create table mid_month_absence (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member (id),
  group_id uuid not null references "group" (id),
  session_date date not null,
  notice text not null check (notice in ('>=3h', '<3h')),
  reported_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open', 'makeup_agreed', 'lost', 'waiting_list_notified')),
  note text
);
create index mid_month_absence_group_date_idx on mid_month_absence (group_id, session_date);
alter table mid_month_absence enable row level security;

create table make_up_assignment (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references member (id),
  origin_absence_id uuid not null references mid_month_absence (id),
  target_group_id uuid not null references "group" (id),
  target_date date not null,
  created_at timestamptz not null default now()
);
create index make_up_assignment_target_idx on make_up_assignment (target_group_id, target_date);
alter table make_up_assignment enable row level security;

create table waiting_list_entry (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references "group" (id),
  name text not null,
  contact text not null,
  type text not null check (type in ('external', 'member')),
  member_id uuid references member (id),
  status text not null default 'waiting' check (status in ('waiting', 'notified', 'attended')),
  created_at timestamptz not null default now()
);
create index waiting_list_entry_group_status_idx on waiting_list_entry (group_id, status);
alter table waiting_list_entry enable row level security;

create table one_time_attendance (
  id uuid primary key default gen_random_uuid(),
  waiting_list_entry_id uuid not null references waiting_list_entry (id),
  group_id uuid not null references "group" (id),
  session_date date not null,
  price_charged numeric(10, 2) not null,
  paid boolean not null default false,
  paid_method text check (paid_method in ('transfer', 'cash')),
  created_at timestamptz not null default now()
);
alter table one_time_attendance enable row level security;
