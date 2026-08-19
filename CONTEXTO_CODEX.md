# Contexto Codex - luminus OS

Este arquivo da continuidade ao desenvolvimento sem reconstruir o raciocinio do zero.

## O que estamos construindo

O luminus OS: ecossistema proprietario da luminus. Decisao do usuario: nao e Notion, e tudo nosso.

Duas zonas (route groups, transparentes na URL):

- `(public)` — site institucional aberto: `/`, `/servicos`, `/diogo`, `/aplicar`. Nav no topo.
- `(internal)` — sistema operacional, protegido por login: `/dashboard`, `/marca`, `/ofertas`, `/conteudo`, `/processos`, `/documentos`, e legados `/operacional`, `/crm`, `/projetos`, `/entregas`, `/financeiro`. Sidebar.

Fluxo operacional central da zona interna:

```text
Lead -> Deal -> Contrato -> Projeto -> Entregas -> Receita -> Dashboard
```

O app interno deve parecer infraestrutura operacional de crescimento, nao landing page.

## Stack atual

Pasta do app: `C:\Users\diogo\Desktop\7funnels\sistema`

- Next.js 16.2.6 (App Router, Turbopack) — APIs mudaram: `cookies()` e `searchParams` sao async; usar `proxy.ts`/`proxy()` em vez de `middleware`.
- React 19.2.4 (useActionState nos forms)
- TypeScript, Tailwind CSS v4 (CSS vars, `@theme inline`)
- lucide-react, next/font (Syne + Inter)
- Playwright para verificacao

Arquivos principais:

- `src/app/layout.tsx` - root: fontes, metadata (title template `%s · luminus`, OG), grain/dot-grid
- `src/app/(public)/layout.tsx` + `src/components/public-nav.tsx` - shell publico
- `src/app/(internal)/layout.tsx` + `src/components/app-shell.tsx` - shell interno (sidebar, header, botao Sair)
- `src/components/ui.tsx` - componentes reutilizaveis (Card, Badge, Table, Timeline, Checklist, Metric, PageHeader, Cta...)
- `src/lib/operational-data.ts` - dados mockados e tipos
- `src/lib/auth.ts` + `src/proxy.ts` + `src/app/login/` - auth da zona interna
- `src/app/icon.svg` - favicon (simbolo "O Feixe")

## Design (atual — v2.0 luminus)

- dark UI (#080808), alta densidade, bordas discretas
- acento **dourado `#C9A227`** (NUNCA azul — azul `#3B82F6` foi aposentado)
- tipografia **Syne** (display) + **Inter** (corpo) — NAO Geist
- grain overlay + dot grid sutis
- layout de produto interno, cards so para entidades/metricas/paineis

Evitar: hero de marketing, gradientes decorativos, cards ornamentais, visual de agencia, textos longos na UI.

Antes de escrever qualquer conteudo, consultar `FONTE_DA_VERDADE.md` (sem SCAN/BUILD/RUN/STACK/7Funnels).

## Auth

- Gate por cookie assinado HMAC-SHA256 (Web Crypto, sem dependencia, edge-compatible). Nao usa next-auth.
- `src/proxy.ts` protege as rotas internas → redirect `/login?from=`. Zona publica aberta.
- Credenciais via env `AUTH_USERNAME`/`AUTH_PASSWORD`/`AUTH_SECRET` (ver `.env.example`). Defaults DEV: `equipe`/`luminus`. Em producao TROCAR — sobretudo `AUTH_SECRET`, senao o segredo do codigo fica publico e da pra forjar sessao.
- Usuario unico hoje; papeis (Diogo/Marketing/IA/Producao) sao evolucao futura.

## Estado atual do app

As 6 fases do PRD estao concluidas. Lint limpo, build verde (19 rotas + /icon.svg). Verificado no browser: gate→login→dashboard→logout; zona publica 200; sem overflow horizontal a 375px nas publicas.

Validacoes:

```powershell
npm run lint
npm run build
npm audit --omit=dev
```

## Regras de produto

1. Todo lead com potencial vira deal.
2. Todo deal ativo precisa de proxima acao.
3. Deal fechado gera contrato.
4. Contrato ativo gera projeto.
5. Projeto ativo gera entregas.
6. Entrega tem responsavel, status e prazo.
7. Contratos FLUXO™ geram receita recorrente mensal.
8. Atrasos e aprovacoes paradas sobem para o dashboard.
9. O sistema favorece rotina diaria e decisao rapida.

## Produtos da luminus

- FLUXO Essencial: recorrente essencial, R$ 2.500/mes, contrato 90 dias.
- FLUXO Core: recorrente completo (mais indicado), R$ 3.500/mes, contrato 90 dias.
- Luminus Scale: coproducao (% sobre receita, negociado), substituiu o antigo FLUXO Scale fixo (R$4.800/mes) em ago/2026 — ver `comercial/luminus_scale_oferta.md`.
- Projetos de Implementacao: Oferta / Landing Page / Tracking / Automacao — escopo unico.

## Proxima etapa tecnica recomendada

Transformar de mock para sistema real:

1. ORM (Prisma ou Drizzle) + Postgres.
2. Modelar: Contact, Deal, Contract, Project, Delivery, Revenue, Post, Document.
3. Seed com os dados atuais de `operational-data.ts`.
4. Telas internas lendo do banco (Server Components) + primeiras mutacoes (novo contato/deal, mudar estagio, criar/atualizar entrega).
5. Evoluir auth para multiplos usuarios + papeis.

## Lembrete de tom

O usuario gosta de velocidade e construcao iterativa. Quando aprovar, avance implementando. Evite voltar para planejamento longo demais.
