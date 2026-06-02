-- luminus OS / Marketing dashboard module
-- Rode este arquivo no Supabase SQL Editor para habilitar /midia.

create extension if not exists pgcrypto;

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

create index if not exists idx_ad_daily_metrics_date_platform on public.ad_daily_metrics(date, platform);
create index if not exists idx_marketing_sources_client on public.marketing_data_sources(client_id, status);
create index if not exists idx_marketing_sync_runs_source on public.marketing_sync_runs(source_id, started_at desc);
create index if not exists idx_marketing_leads_client on public.marketing_lead_responses(client_id, submitted_at desc);
create index if not exists idx_marketing_custom_metrics_client on public.marketing_custom_metrics(client_id, status);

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

notify pgrst, 'reload schema';
