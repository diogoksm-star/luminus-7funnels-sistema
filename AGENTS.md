<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes. APIs, conventions, and file structure may differ from training data. Read relevant Next.js docs before writing code and heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# luminus OS - Contexto Para Agentes

## ⛔ Terminologia — leia antes de escrever conteudo

Antes de escrever qualquer copy, mock ou conteudo, consulte **`FONTE_DA_VERDADE.md`** (raiz de `sistema/`).

NUNCA usar (modelo de oferta v1 aposentado): **SCAN, BUILD, RUN, RUN Core, RUN Growth, STACK**. Tambem aposentados: **7Funnels** e accent azul `#3B82F6`.

Oferta atual: **FLUXO Essencial / Core / Scale** (recorrente) + **Projetos de Implementacao** (Oferta, Landing Page, Tracking, Automacao). Marca: **luminus** (caixa baixa), accent **`#C9A227`**.

## Direcao do produto

Este app e o sistema interno proprietario da luminus. Nao e Notion, nao e landing page e nao e um painel decorativo. A decisao do usuario foi: "quero notion nao, e tudo nosso mesmo".

O produto deve operar a empresa de ponta a ponta:

- CRM
- Pipeline comercial
- Contratos
- Projetos
- Entregas
- Financeiro / receita
- Conteudo
- Documentos internos
- Inteligencia e automacoes futuras

Fluxo principal do sistema:

```text
Lead -> Deal -> Contrato -> Projeto -> Entregas -> Receita -> Dashboard
```

## Estado atual

App criado em `sistema/` com:

- Next.js 16.2.6
- React 19.2.4
- TypeScript
- Tailwind CSS v4
- lucide-react
- Playwright instalado para verificacao

As 6 fases do ecossistema (PRD_ecossistema_luminus.md) estao **concluidas**. O app usa route groups: `(public)` (nav no topo, sem login) e `(internal)` (sidebar, protegido por auth).

Rotas — ZONA PUBLICA (aberta, sem login):

- `/` Home institucional
- `/servicos` Sistema FLUXO + Projetos de Implementacao
- `/diogo` Posicionamento do Diogo (SO conteudo publico)
- `/aplicar` Aplicacao luminus — wizard client-only, NAO envia para backend
- `/login` Entrada da equipe (server-rendered)

Rotas — ZONA INTERNA (protegida por auth):

- `/dashboard` Visao operacional (era `/`)
- `/marca` Brand guide vivo
- `/ofertas` Catalogo de ofertas
- `/conteudo` Pilares + posts prontos
- `/processos` Onboarding, operacao, stack
- `/documentos` Biblioteca interna
- `/operacional`, `/crm`, `/projetos`, `/entregas`, `/financeiro` (legados, ainda em estilo v1)

Auth (zona interna):

- Cookie assinado HMAC-SHA256 via Web Crypto (sem dependencia, edge-compatible) — NAO usa next-auth.
- `src/lib/auth.ts` (createSession/verifySession/validateCredentials), `src/proxy.ts` (protecao via convencao `proxy` do Next 16, NAO `middleware`), `src/app/login/` (page + login-form + actions).
- Credenciais via env `AUTH_USERNAME`/`AUTH_PASSWORD`/`AUTH_SECRET`. Defaults DEV: `equipe`/`luminus`. Ver `.env.example`. **TROCAR em producao — sobretudo AUTH_SECRET.**

Dados mockados ficam em:

- `src/lib/operational-data.ts`

Componentes compartilhados:

- `src/components/app-shell.tsx` (shell interno: sidebar + header + botao Sair)
- `src/components/public-nav.tsx` (nav da zona publica)
- `src/components/ui.tsx`
- `src/components/tabs.tsx`

## Comandos

Use sempre a pasta `sistema/`:

```powershell
npm run dev
npm run lint
npm run build
npm audit --omit=dev
```

Servidor local padrao:

```text
http://localhost:3000
```

## Verificacao feita

Ultimo estado validado:

- `npm run lint` passou
- `npm run build` passou
- todas as rotas carregaram via Playwright
- `npm audit --omit=dev` ficou sem vulnerabilidades apos override de `postcss`

O erro de WebSocket HMR pode aparecer em Playwright/dev server e nao indica falha da aplicacao renderizada.

## Direcao visual

O sistema deve parecer:

- infraestrutura operacional
- software interno de growth
- preciso
- tecnico
- escuro, limpo e denso
- mais Linear/Vercel/Notion operacional do que agencia/landing page

Evitar:

- hero marketing
- gradientes decorativos
- cards ornamentais sem funcao
- visual de agencia de marketing
- textos explicativos longos dentro da interface

## Regras funcionais importantes

- Deal ativo nao pode ficar sem proxima acao.
- Deal fechado deve gerar contrato.
- Contrato ativo deve gerar projeto.
- Projeto ativo deve ter entregas vinculadas.
- Entrega deve ter responsavel e data.
- Contratos FLUXO™ devem gerar receita recorrente mensal.
- Atrasos devem aparecer no dashboard.
- Aprovacao com cliente parada deve aparecer como risco.
- Renovacao proxima deve aparecer para Diogo.

## Proximos passos recomendados

Auth basica (gate por cookie) JA existe. Falta o sistema real:

1. Adicionar banco real com Postgres + ORM.
2. Criar schema para Contact, Deal, Contract, Project, Delivery, Revenue, Post e Document.
3. Substituir mocks por queries server-side.
4. Criar CRUD inicial para CRM e Entregas.
5. Evoluir o auth: multiplos usuarios + papeis (Diogo, Marketing, IA, Producao). Hoje e usuario unico via env.
6. Criar templates automaticos de projeto por produto.
7. Gerar receita recorrente automaticamente para contratos FLUXO™.

Pendencias de polimento (opcionais): reskin das paginas legadas (`/crm`, `/projetos`, `/entregas`, `/financeiro`, `/operacional`); navegacao mobile na zona interna (sidebar e `max-xl:hidden`, sem drawer).

Bloqueadores de lancamento (fora de codigo): credenciais reais de producao via env; dominio luminus.com.br; deploy; links de agendamento (placeholders nos docs).

