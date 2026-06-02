# Supabase setup

## 1. Criar projeto

1. Acesse https://supabase.com.
2. Crie um novo projeto.
3. Guarde a senha do banco.

## 2. Criar tabelas

1. No painel do Supabase, abra `SQL Editor`.
2. Cole o conteudo de `schema.sql`.
3. Execute.

## 3. Configurar env local

Crie `sistema/.env.local` com:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Os valores ficam em `Project Settings > API`.

Use a `service_role` apenas no servidor. Nunca exponha no browser.

## 4. Proximo passo de implementacao

1. Conectar `/aplicar` em `applications`.
2. Calcular score e criar `leads`.
3. Criar `process_runs` para `sop-fit`.
4. Trocar checklists locais por `process_run_items`.
5. Migrar CRM, projetos, entregas e financeiro para leitura do Supabase.

## 5. Ads no futuro

As tabelas `ad_accounts` e `ad_daily_metrics` sao a base para extractors de Meta Ads,
Google Ads e GA4.

No comeco, os extractors podem salvar metricas diarias no Postgres. Quando o volume
crescer, BigQuery pode virar o data warehouse de analytics pesado.
