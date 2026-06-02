# PRD — Ecossistema Visual luminus
**Versão 1.0 · Maio 2026**

---

## 1. Visão

Um único produto web em Next.js que unifica tudo que a luminus tem definido — marca, ofertas, conteúdo, processos e documentos — numa experiência visual coesa com a identidade da empresa.

Não é um site + um sistema separado. É um ecossistema: chega em qualquer ponto e está dentro da luminus.

**O princípio de transformação:** cada documento existente (`.md`, `.docx`, planilha) deixa de ser arquivo e vira uma página visual — condensada, navegável, com hierarquia visual clara.

---

## 2. Dois mundos, um produto

```
luminus.com.br/
│
├── ZONA PÚBLICA        → o que clientes e prospects veem
│   Sem autenticação. Apresenta a marca, as ofertas, o mecanismo.
│
└── ZONA INTERNA        → o que a equipe usa
    Com autenticação. O sistema operacional da empresa.
```

---

## 3. Arquitetura de Rotas

### 3.1 Zona Pública

| Rota | O que é | Fonte de conteúdo |
|---|---|---|
| `/` | Hero + proposta + FLUXO™ + CTA | `Site/index.html` + brand guide |
| `/servicos` | FLUXO Essencial / Core / Scale + Projetos de Implementação | `comercial/7_funnels_arquitetura_de_oferta.md` |
| `/diogo` | Perfil Kaleo — credibilidade e posicionamento | `Perfil-Kaleo-Analise-Completa.md` + `conteudo/diogo_kaleo_v4.docx` |
| `/aplicar` | Formulário de aplicação ao FLUXO™ | `comercial/7_funnels_aplicacao_fluxo.md` |

### 3.2 Zona Interna — 5 Módulos

| Rota | Módulo | O que contém |
|---|---|---|
| `/marca` | **Marca** | Brand guide visual interativo |
| `/ofertas` | **Ofertas** | Arquitetura de oferta + entregáveis por plano |
| `/conteudo` | **Conteúdo & Lançamento** | Posts prontos, calendário, estratégia, ações de lançamento |
| `/processos` | **Processos** | Manual operacional, rotinas, scripts, checklists |
| `/documentos` | **Documentos** | Hub de todos os arquivos transformados em páginas visuais |
| `/` (interno) | **Dashboard** | Visão geral do ecossistema + atalhos rápidos |

---

## 4. Módulos — Especificação de Conteúdo

### Módulo 1 — Marca

**O que vira visual:** o brand guide completo deixa de ser um `.md` e vira um painel navegável onde cada seção é uma experiência própria.

| Seção | Como apresentar |
|---|---|
| Logo + versões | Grid de logos com fundo preto/branco para visualizar cada versão, regras de uso |
| Paleta de cores | Swatches interativos com hex, nome e caso de uso |
| Tipografia | Showcase das fontes com escala real — Syne display, Inter body |
| Elementos visuais | Demonstração ao vivo: dot grid, grain overlay, bordas, superfícies |
| Voz e tom | Tabela comparativa: "Evitar × luminus" — os exemplos do brand guide |
| Posicionamento | A tese central destacada, as crenças da marca, taglines |
| Vocabulário | Tabela de termos proprietários com uso correto |

**Arquivo-fonte:** `marca/luminus/luminus_brand_guide.md`

---

### Módulo 2 — Ofertas

**O que vira visual:** cada plano e cada projeto de implementação vira um card completo com escopo, ICP, preço e entregáveis. A lógica comercial vira um fluxo visual.

| Seção | Como apresentar |
|---|---|
| FLUXO Essencial / Core / Scale | 3 cards lado a lado — preço, ICP, escopo, diferenciais |
| Projetos de Implementação | 4 cards — quando usar, preço, prazo |
| Fluxo de entrada | Diagrama visual: Aplicação → Score → Call → Proposta → Onboarding |
| Entregáveis por plano | Expandível por plano — o que o cliente recebe exatamente |
| Proposta padrão | Preview do template com placeholders visíveis |

**Arquivos-fonte:**
- `comercial/7_funnels_arquitetura_de_oferta.md`
- `comercial/7_funnels_estrutura_comercial_fluxo.md`
- `comercial/7_funnels_produtos_entregaveis.md` (entregáveis por plano FLUXO + Projetos de Implementação)
- `comercial/7_funnels_proposta_padrao.md`

---

### Módulo 3 — Conteúdo & Lançamento

**O que vira visual:** posts prontos viram cards de preview. Estratégia vira painel de pilares. Ações de lançamento viram timeline.

| Seção | Como apresentar |
|---|---|
| Estratégia Instagram | 4 pilares em cards — dia, formato, objetivo |
| Posts prontos (Lote 1+2) | Grid de cards — título, pilar, status (pronto/publicado), ação rápida para ver o post |
| Preview de post | Modal com slides simulados do carrossel + legenda |
| Calendário | Visualização semanal simples — quais posts vão em quais dias |
| Ações de lançamento | Timeline com marcos, datas e status |
| Estratégia YouTube | 3 séries, 20 vídeos — estado de cada um |

**Arquivos-fonte:**
- `conteudo/7_funnels_instagram_system_guide.md`
- `conteudo/7_funnels_instagram_operacional.md`
- `conteudo/7_funnels_posts_prontos.md`
- `conteudo/7_funnels_posts_lote2.md`
- `conteudo/7_funnels_primeiros_9_posts.md`
- `conteudo/7_funnels_youtube_strategy.md`

---

### Módulo 4 — Processos

**O que vira visual:** o manual operacional vira um hub de processos com cards por papel/função. Rotinas viram checklists interativos. Scripts viram páginas de leitura limpa.

| Seção | Como apresentar |
|---|---|
| Papéis da equipe | Cards de função — responsabilidades, ferramentas, KPIs |
| Onboarding de clientes | Step-by-step visual — 7 dias de onboarding |
| Rotinas operacionais | Checklists por frequência (diário / semanal / mensal) |
| Rotina do fundador | Blocos de tempo visuais — manhã, tarde, semana, mês |
| Scripts comerciais | Roteiro da call, tratamento de objeções — formato de leitura limpa |
| Playbook de prospecção | ICP + canais + cadência em formato de guia visual |
| Diagnóstico FLUXO™ | Checklist das 5 camadas do FLUXO™ — formato de avaliação |

**Arquivos-fonte:**
- `operacional/7_funnels_manual_operacional.md`
- `operacional/7_funnels_rotina_fundador.md`
- `comercial/7_funnels_roteiro_call_fluxo.md`
- `comercial/7_funnels_playbook_prospeccao.md`
- Diagnóstico das 5 camadas do FLUXO™ (ver `comercial/7_funnels_arquitetura_de_oferta.md`)

---

### Módulo 5 — Documentos

**O que vira visual:** hub centralizado de todos os arquivos. Cada documento vira uma página renderizada, não um download. Navegação por categoria + busca.

| Categoria | Documentos |
|---|---|
| Comercial | Arquitetura de oferta, aplicação FLUXO™, roteiro de call, proposta padrão, playbook de prospecção |
| Entregáveis | Entregáveis por plano FLUXO (Essencial/Core/Scale) + Projetos de Implementação |
| Operacional | Manual operacional, PRD sistema interno, rotina do fundador |
| Conteúdo | Guia Instagram, operacional Instagram, YouTube |
| Marca | Brand guide, universo de marca, direção conceitual |
| Referência | Dossiê Andrei Lunev (Bid Caps), perfil Kaleo |

**Comportamento:** clicar num documento abre a versão renderizada (markdown → HTML visual com tema luminus), não faz download.

---

### Dashboard Interno

Visão geral rápida ao fazer login. Mostra:
- Atalhos para os 5 módulos
- Posts pendentes de publicação (conteúdo)
- Últimos documentos acessados
- Estado do lançamento (timeline resumida)

---

## 5. Design System

Tudo definido em `marca/luminus/luminus_brand_guide.md`. Resumo de implementação:

### Tokens CSS
```css
/* Superfícies */
--bg:           #080808
--surface:      #0D0D0D
--surface-2:    #131313
--border:       #1C1C1C

/* Texto */
--text:         #FFFFFF
--muted:        #6B6B6B

/* Accent */
--gold:         #C9A227
--gold-light:   #D4B040
--gold-dim:     rgba(201,162,39,0.10)
--gold-glow:    rgba(201,162,39,0.18)
```

### Tipografia
```css
--font-display: 'Syne', sans-serif;   /* headlines */
--font-body:    'Inter', sans-serif;  /* tudo mais */
```

### Elementos obrigatórios no layout base
- **Grain overlay** — ruído sutil em todo o body (opacity 0.025)
- **Dot grid** — padrão de pontos em hero e aberturas de seção
- **Bordas** — sempre `1px solid #1C1C1C`
- **Motion** — transições `200–300ms ease`, hover em cards `translateY(-2px)`
- **CTA principal** — `#C9A227` com texto `#000000`

### Componentes a construir (base)
| Componente | Uso |
|---|---|
| `Card` | Cards de oferta, posts, documentos, processos |
| `Section` | Wrapper com label dourado + título + conteúdo |
| `Badge` | Status, pilares, categorias |
| `Modal` | Preview de posts, documentos |
| `Nav` | Navegação lateral interna + topo público |
| `Table` | Tabelas de entregáveis, preços, termos |
| `Timeline` | Fluxo de entrada, ações de lançamento |
| `Checklist` | Rotinas operacionais, onboarding |
| `Tabs` | Alternância entre planos, categorias |

---

## 6. Stack Técnico

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Framework | Next.js 15 (App Router) | Base já existe em `sistema/` |
| Linguagem | TypeScript | Já configurado |
| Estilização | Tailwind CSS | Já instalado, tokens via CSS variables |
| Fontes | `next/font` com Syne + Inter | Sem layout shift, carregamento otimizado |
| Markdown → HTML | `gray-matter` + `remark` + `rehype` | Renderizar os `.md` como páginas visuais |
| Autenticação | `next-auth` com credentials simples | Proteger zona interna — equipe de 3 pessoas |
| Ícones | `lucide-react` | Consistência, tree-shakable |

---

## 7. Fases de Entrega

### Fase 1 — Base (Design System + Shell)
- Configurar tokens CSS no Tailwind
- Importar Syne + Inter via `next/font`
- Construir componentes base: Card, Section, Badge, Nav, Table
- Layout shell: nav lateral (interno) + nav topo (público)
- Grain overlay + dot grid como elementos globais

**Entrega:** o ecossistema com identidade luminus aplicada, navegável, sem conteúdo ainda.

---

### Fase 2 — Zona Pública
- `/` — Hero com Sistema FLUXO™, ofertas resumidas, CTA
- `/servicos` — FLUXO™ completo + Projetos de Implementação
- `/diogo` — Perfil + credibilidade
- `/aplicar` — Formulário de aplicação

**Entrega:** o site público da luminus substitui os 4 HTMLs estáticos.

---

### Fase 3 — Módulos Internos: Marca + Ofertas
- `/marca` — Brand guide interativo completo
- `/ofertas` — Arquitetura de oferta + entregáveis por plano

**Entrega:** os dois módulos que não dependem de conteúdo dinâmico — mais estruturais.

---

### Fase 4 — Módulos Internos: Conteúdo + Processos
- `/conteudo` — Posts, calendário, estratégia, YouTube, ações de lançamento
- `/processos` — Manual operacional, rotinas, scripts, checklists

**Entrega:** o núcleo operacional da empresa no sistema.

---

### Fase 5 — Documentos + Dashboard
- `/documentos` — Hub com todos os `.md` renderizados como páginas visuais
- `/` (interno) — Dashboard com visão geral e atalhos

**Entrega:** ecossistema completo, tudo acessível.

---

### Fase 6 — Auth + Polimento
- Autenticação simples protegendo a zona interna (`/marca`, `/ofertas`, `/conteudo`, `/processos`, `/documentos`)
- Zona pública permanece aberta
- Ajustes de performance, SEO para zona pública, refinamentos visuais

**Entrega:** produto pronto para uso da equipe + clientes.

---

## 8. Fora do Escopo (v1)

- CRM de clientes (gestão de contas ativas)
- Relatórios financeiros
- Integração com ferramentas externas (Meta Ads, Google Analytics)
- Módulo de contratos
- App mobile

Esses módulos existem no `sistema/` atual e podem ser integrados em versões futuras.

---

## 9. Inventário de Conteúdo — Estado Atual

| Arquivo | Estado | Fase |
|---|---|---|
| `marca/luminus/luminus_brand_guide.md` | Pronto | 1 + 3 |
| `comercial/7_funnels_arquitetura_de_oferta.md` | Pronto | 2 + 3 |
| `comercial/7_funnels_aplicacao_fluxo.md` | Pronto | 2 |
| `comercial/7_funnels_roteiro_call_fluxo.md` | Pronto | 4 |
| `comercial/7_funnels_proposta_padrao.md` | Pronto | 3 |
| `comercial/7_funnels_playbook_prospeccao.md` | Pronto | 4 |
| `comercial/7_funnels_produtos_entregaveis.md` | Pronto | 3 |
| `operacional/7_funnels_manual_operacional.md` | Pronto | 4 |
| `operacional/7_funnels_rotina_fundador.md` | Pronto | 4 |
| `conteudo/7_funnels_posts_prontos.md` | Pronto | 4 |
| `conteudo/7_funnels_posts_lote2.md` | Pronto | 4 |
| `conteudo/7_funnels_primeiros_9_posts.md` | Pronto | 4 |
| `conteudo/7_funnels_instagram_system_guide.md` | Pronto | 4 |
| `conteudo/7_funnels_youtube_strategy.md` | Pronto | 4 |
| `Perfil-Kaleo-Analise-Completa.md` | Pronto | 2 |
| Ações de lançamento | **Faltando** | 4 |
| Processos replicáveis por plano | **Faltando** | 4 |

---

*luminus — PRD Ecossistema Visual v1.0 · maio 2026*
