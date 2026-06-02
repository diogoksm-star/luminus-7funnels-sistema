-- luminus OS / Supabase schema v0.1
-- Rode este arquivo no Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  email text,
  whatsapp text,
  source text,
  business text,
  offer text,
  ticket text,
  revenue text,
  acquisition text[],
  bottleneck text,
  budget text,
  reason text,
  extra text,
  answers jsonb not null default '{}'::jsonb,
  score integer not null default 0 check (score >= 0 and score <= 100),
  recommended_product text,
  status text not null default 'new',
  next_action text,
  next_action_at timestamptz
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  application_id uuid references public.applications(id) on delete set null,
  name text not null,
  business text,
  source text,
  stage text not null default 'application',
  priority text not null default 'medium',
  score integer not null default 0 check (score >= 0 and score <= 100),
  recommended_product text,
  value numeric(12,2) not null default 0,
  probability integer not null default 0 check (probability >= 0 and probability <= 100),
  owner text not null default 'Diogo',
  next_action text,
  next_action_at timestamptz,
  notes text
);

create table if not exists public.processes (
  id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null,
  area text not null,
  status text not null default 'active',
  priority text not null default 'medium',
  owner text not null,
  cadence text,
  source_path text,
  output text,
  checklist jsonb not null default '[]'::jsonb
);

create table if not exists public.process_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  process_id text not null references public.processes(id) on delete cascade,
  title text not null,
  linked_type text,
  linked_id uuid,
  linked_label text,
  owner text not null default 'Diogo',
  status text not null default 'not_started',
  due_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  next_step text,
  notes text
);

create table if not exists public.process_run_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  process_run_id uuid not null references public.process_runs(id) on delete cascade,
  position integer not null default 0,
  label text not null,
  checked boolean not null default false,
  checked_at timestamptz,
  checked_by text,
  item_owner text,
  item_due_at timestamptz
);

-- migration (run once in Supabase dashboard if table already exists):
-- alter table public.process_run_items
--   add column if not exists item_owner text,
--   add column if not exists item_due_at timestamptz;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  product text,
  status text not null default 'active',
  owner text not null default 'Diogo',
  notes text
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.clients(id) on delete cascade,
  name text not null,
  product text,
  status text not null default 'pre_onboarding',
  owner text not null default 'Diogo',
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  start_at date,
  due_at date,
  next_call_at timestamptz,
  next_milestone text,
  risk text not null default 'on_track',
  scope jsonb not null default '[]'::jsonb
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  project_id uuid references public.projects(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade,
  title text not null,
  type text,
  owner text not null default 'Diogo',
  status text not null default 'todo',
  due_at date,
  risk text not null default 'on_track',
  note text
);

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.clients(id) on delete cascade,
  product text not null,
  mrr numeric(12,2) not null default 0,
  total_contract numeric(12,2) not null default 0,
  status text not null default 'active',
  start_at date,
  renewal_at date,
  next_invoice_at date
);

create table if not exists public.receivables (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.clients(id) on delete set null,
  contract_id uuid references public.contracts(id) on delete set null,
  description text not null,
  type text,
  value numeric(12,2) not null default 0,
  due_at date,
  status text not null default 'planned'
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor text not null default 'sistema',
  action text not null,
  title text not null,
  description text,
  entity_type text not null,
  entity_id uuid,
  client_id uuid references public.clients(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.operation_notes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  author text not null default 'Diogo',
  body text not null,
  note_type text not null default 'nota',
  client_id uuid references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade
);

-- Marketing metrics foundation. Extractors will populate this later.
create table if not exists public.ad_accounts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  platform text not null,
  external_account_id text not null,
  name text not null,
  client_id uuid references public.clients(id) on delete set null,
  unique(platform, external_account_id)
);

create table if not exists public.ad_daily_metrics (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  platform text not null,
  account_id uuid references public.ad_accounts(id) on delete cascade,
  campaign_external_id text,
  campaign_name text,
  adset_external_id text,
  adset_name text,
  ad_external_id text,
  ad_name text,
  spend numeric(12,2) not null default 0,
  impressions integer not null default 0,
  clicks integer not null default 0,
  leads integer not null default 0,
  purchases integer not null default 0,
  revenue numeric(12,2) not null default 0,
  raw jsonb not null default '{}'::jsonb
);

create table if not exists public.marketing_data_sources (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.clients(id) on delete cascade,
  name text not null,
  source_type text not null default 'meta_ads_stract',
  provider text not null default 'google_sheets',
  sheet_url text,
  sheet_id text,
  sheet_tab text,
  status text not null default 'active',
  sync_hour text not null default '20:15',
  last_synced_at timestamptz,
  mapping jsonb not null default '{}'::jsonb,
  notes text
);

create table if not exists public.marketing_sync_runs (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.marketing_data_sources(id) on delete set null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running',
  rows_read integer not null default 0,
  rows_imported integer not null default 0,
  error text,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.marketing_lead_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source_id uuid references public.marketing_data_sources(id) on delete set null,
  client_id uuid references public.clients(id) on delete cascade,
  submitted_at timestamptz,
  name text,
  email text,
  phone text,
  campaign_name text,
  ad_name text,
  status text not null default 'novo',
  qualified boolean not null default false,
  revenue numeric(12,2) not null default 0,
  raw jsonb not null default '{}'::jsonb
);

create table if not exists public.marketing_custom_metrics (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.clients(id) on delete cascade,
  name text not null,
  metric_key text not null,
  formula text not null,
  format text not null default 'number',
  description text,
  status text not null default 'active'
);

create index if not exists idx_applications_status on public.applications(status);
create index if not exists idx_leads_stage on public.leads(stage);
create index if not exists idx_process_runs_process on public.process_runs(process_id);
create index if not exists idx_deliveries_status on public.deliveries(status);
create index if not exists idx_receivables_status on public.receivables(status);
create index if not exists idx_activity_logs_client on public.activity_logs(client_id, created_at desc);
create index if not exists idx_activity_logs_project on public.activity_logs(project_id, created_at desc);
create index if not exists idx_activity_logs_entity on public.activity_logs(entity_type, entity_id);
create index if not exists idx_operation_notes_client on public.operation_notes(client_id, created_at desc);
create index if not exists idx_operation_notes_project on public.operation_notes(project_id, created_at desc);
create index if not exists idx_ad_daily_metrics_date_platform on public.ad_daily_metrics(date, platform);
create index if not exists idx_marketing_sources_client on public.marketing_data_sources(client_id, status);
create index if not exists idx_marketing_sync_runs_source on public.marketing_sync_runs(source_id, started_at desc);
create index if not exists idx_marketing_leads_client on public.marketing_lead_responses(client_id, submitted_at desc);
create index if not exists idx_marketing_custom_metrics_client on public.marketing_custom_metrics(client_id, status);

alter table public.applications enable row level security;
alter table public.leads enable row level security;
alter table public.processes enable row level security;
alter table public.process_runs enable row level security;
alter table public.process_run_items enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.deliveries enable row level security;
alter table public.contracts enable row level security;
alter table public.receivables enable row level security;
alter table public.activity_logs enable row level security;
alter table public.operation_notes enable row level security;
alter table public.ad_accounts enable row level security;
alter table public.ad_daily_metrics enable row level security;
alter table public.marketing_data_sources enable row level security;
alter table public.marketing_sync_runs enable row level security;
alter table public.marketing_lead_responses enable row level security;
alter table public.marketing_custom_metrics enable row level security;

grant usage on schema public to anon, authenticated, service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;

alter default privileges in schema public grant all privileges on tables to service_role;
alter default privileges in schema public grant all privileges on sequences to service_role;
alter default privileges in schema public grant all privileges on functions to service_role;

-- The app currently uses server-side service role access for internal data.
-- Add user-based RLS policies when Supabase Auth replaces the local cookie auth.
