-- luminus OS / Metricas dinamicas e dashboard personalizado por cliente.
-- detected_fields: colunas que vieram na ultima sincronizacao da planilha.
-- marketing_dashboard_metrics: quais dessas o cliente escolheu exibir.

alter table public.marketing_data_sources
  add column if not exists detected_fields jsonb not null default '[]'::jsonb;

create table if not exists public.marketing_dashboard_metrics (
  client_id uuid primary key references public.clients(id) on delete cascade,
  updated_at timestamptz not null default now(),
  fields jsonb not null default '[]'::jsonb
);

alter table public.marketing_dashboard_metrics enable row level security;
grant all privileges on public.marketing_dashboard_metrics to service_role;

notify pgrst, 'reload schema';
