-- Run this once against your Neon database (see README for how).

create extension if not exists "pgcrypto";

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  done boolean not null default false,
  priority smallint not null default 2, -- 1=high 2=medium 3=low
  due_date date,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null default '#E8A33D',
  target_per_week smallint not null default 7,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references habits(id) on delete cascade,
  log_date date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  body text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_done on tasks(done);
create index if not exists idx_habit_logs_habit on habit_logs(habit_id, log_date);

-- Calendar --------------------------------------------------------------

create table if not exists event_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null,
  icon text not null default '✦',
  created_at timestamptz not null default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category_id uuid references event_categories(id) on delete set null,
  event_date date not null,
  start_time time,
  end_time time,
  all_day boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_date on events(event_date);

insert into event_categories (name, color, icon) values
  ('Holiday', '#E8A33D', '🎉'),
  ('Birthday', '#E36D9C', '🎂'),
  ('Meeting', '#4FB0A5', '📅'),
  ('Work', '#5B8DEF', '💼'),
  ('School', '#9B7EDE', '🎓'),
  ('Personal', '#8B93A1', '✦')
on conflict (name) do nothing;

-- Academics ---------------------------------------------------------------

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null default '#4FB0A5',
  created_at timestamptz not null default now()
);

create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete cascade,
  title text not null,
  due_date date,
  status text not null default 'not_started', -- not_started | in_progress | done
  points_possible double precision,
  points_earned double precision,
  created_at timestamptz not null default now()
);

create index if not exists idx_assignments_course on assignments(course_id);
create index if not exists idx_assignments_due on assignments(due_date);
