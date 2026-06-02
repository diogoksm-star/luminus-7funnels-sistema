-- luminus OS / Classificacao manual de campanhas
-- Substitui a inferencia automatica pelo nome: a equipe marca canal/regiao/
-- publico/criativo por campanha, e o dashboard agrega por esses valores.

create table if not exists public.marketing_campaign_tags (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.clients(id) on delete cascade,
  campaign_name text not null,
  canal text,
  regiao text,
  publico text,
  criativo text,
  objetivo text,
  unique (client_id, campaign_name)
);

create index if not exists idx_campaign_tags_client on public.marketing_campaign_tags(client_id, campaign_name);

alter table public.marketing_campaign_tags enable row level security;

grant all privileges on public.marketing_campaign_tags to service_role;

notify pgrst, 'reload schema';
