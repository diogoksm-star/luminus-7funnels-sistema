# luminus — Brand Guide
### Versão 1.0 · Maio 2026

---

## Índice

1. [A Marca](#1-a-marca)
2. [Logo](#2-logo)
3. [Cores](#3-cores)
4. [Tipografia](#4-tipografia)
5. [Elementos Visuais](#5-elementos-visuais)
6. [Voz e Tom](#6-voz-e-tom)
7. [Posicionamento](#7-posicionamento)
8. [Vocabulário Proprietário](#8-vocabulário-proprietário)
9. [Aplicações](#9-aplicações)

---

## 1. A Marca

**luminus** não é uma agência de tráfego.

A luminus constrói arquiteturas de receita para especialistas, criadores e negócios de autoridade que já possuem atenção — mas ainda operam sem sistema.

A sensação que a marca deve transmitir:

> "Esses caras enxergam exatamente onde o dinheiro está vazando."

Não:
- uma agência moderna
- uma startup com gradiente
- uma consultoria genérica
- uma empresa de guru de marketing

Sim:
- uma infraestrutura operacional de crescimento
- uma empresa que opera monetização como engenharia
- clareza dentro da escuridão

---

## 2. Logo

### 2.1 Anatomia

O logo é composto por dois elementos:

**Símbolo — O Feixe**
Forma semicircular com 4 raios em cunha irradiando de um ponto de origem — evoca feixes de luz se expandindo. É a visualização literal de *fluxo luminoso*: a quantidade de luz que uma fonte irradia. O mesmo conceito do Sistema FLUXO™ aplicado à receita.

**Wordmark**
"luminus" em caixa baixa, tipografia arredondada e bold. Detalhe de assinatura: a estrela de 4 pontas (✦) substitui o ponto do "i" — o momento preciso em que a luz aparece.

### 2.2 Versões Oficiais

| Versão | Uso |
|---|---|
| **Preta** — símbolo e wordmark pretos | Fundos brancos e claros |
| **Dourada** — símbolo e wordmark dourados | Fundos brancos e claros (destaque) |
| **Branca** *(inverter a preta)* | Fundos escuros — uso principal no site e docs |
| **Dourada s/ fundo** | Elemento de destaque em superfícies escuras |

### 2.3 Arquivos disponíveis

```
logos/
  Prancheta 1.png          — versão preta (PNG, alta res)
  Prancheta 1-100.jpg.jpeg — versão preta (JPEG)
  Prancheta 1_1.png        — versão dourada (PNG, alta res)
  Prancheta 1_1-100.jpg    — versão dourada (JPEG)
```

### 2.4 Espaço mínimo

Área de proteção ao redor do logo = altura do símbolo em todos os lados. Nunca comprimir, nunca encostar outros elementos.

### 2.5 Regras de uso

**Fazer:**
- Usar em fundos limpos (preto, branco, dourado)
- Manter proporções originais
- Usar a versão branca em aplicações escuras
- Usar o símbolo isolado como ícone/favicon

**Não fazer:**
- Alterar cores fora das versões oficiais
- Deformar ou reposicionar símbolo e wordmark
- Adicionar sombras, gradientes ou efeitos
- Colocar sobre fundos com muito ruído visual
- Escrever "LUMINUS" em maiúsculas no wordmark — o logo é caixa baixa

---

## 3. Cores

### 3.1 Paleta Principal

```
Preto            #000000   — background principal, identidade central
Preto profundo   #080808   — variação digital
Dourado          #C9A227   — accent, Sistema FLUXO™, momentos de destaque
Branco           #FFFFFF   — texto sobre escuro, logo invertido
```

> **O dourado é a luz.** Não é decoração — é o elemento que representa o momento em que o sistema funciona, onde o FLUXO acontece. Usar com precisão, não com generosidade.

### 3.2 Paleta Digital (Dark Theme — uso no site e docs)

```css
--bg:           #080808   /* fundo principal */
--surface:      #0D0D0D   /* cards, seções */
--surface-2:    #131313   /* hover states, elevações */
--border:       #1C1C1C   /* separadores */
--border-light: #242424   /* bordas de interação */
--text:         #FFFFFF   /* texto principal */
--muted:        #6B6B6B   /* texto secundário */
--faint:        #333333   /* elementos muito sutis */

--gold:         #C9A227   /* accent principal */
--gold-light:   #D4B040   /* hover, foco */
--gold-dim:     rgba(201,162,39,0.10)  /* fundo de destaque sutil */
--gold-glow:    rgba(201,162,39,0.18)  /* glow em CTAs e elementos ativos */
```

### 3.3 Hierarquia de Cor

| Elemento | Cor |
|---|---|
| Background | `#080808` |
| Texto principal | `#FFFFFF` |
| Texto secundário | `#6B6B6B` |
| Bordas | `#1C1C1C` |
| CTA principal | `#C9A227` com texto `#000000` |
| Label / tag / eyebrow | `#C9A227` |
| Hover de superfície | `#131313` |
| Ícone accent | `#C9A227` |

### 3.4 Proibições de Cor

- Sem azul corporativo (`#3B82F6` era da 7Funnels — aposentado)
- Sem gradientes coloridos
- Sem cores vibrantes em elementos de interface
- Dourado usado com parcimônia — perde força quando usado em excesso
- Sem fundo branco como tema principal do site

---

## 4. Tipografia

### 4.1 Famílias

| Papel | Família | Peso | Uso |
|---|---|---|---|
| **Wordmark** | Typeface do logo (arredondada, bold) | ExtraBold/Black | Apenas no logo |
| **Display** | Syne | 700–800 | Headlines, hero, títulos de seção |
| **Interface** | Inter | 300–600 | Body, labels, UI, documentos |

```css
--font-display: 'Syne', sans-serif;
--font-body:    'Inter', sans-serif;
```

### 4.2 Escala Tipográfica

```css
h1:   clamp(2.75rem, 6.5vw, 5.25rem)  / weight 700  / letter-spacing -0.035em
h2:   clamp(1.875rem, 4vw, 3.25rem)   / weight 600  / letter-spacing -0.025em
h3:   1.125rem                         / weight 600  / letter-spacing -0.01em
body: 1rem                             / weight 400  / line-height 1.75
small: 0.6875rem                       / weight 600  / letter-spacing 0.12em / uppercase
```

### 4.3 Labels e Eyebrows

Labels de seção (ex: "Sistema FLUXO™", "Para quem") usam:
- `0.6875rem` / `font-weight 600` / `letter-spacing 0.12em` / `text-transform uppercase`
- Cor: `#C9A227` com ponto dourado antes `•`

### 4.4 Regras

- Tracking negativo em headlines — cria densidade e peso
- Nunca usar fonte decorativa além das definidas
- Syne para impacto visual, Inter para leitura
- Itálico reservado para citações e ênfases conceituais

---

## 5. Elementos Visuais

### 5.1 Textura — Grain Overlay

Ruído sutil sobre o background cria profundidade e materialidade. Sensação de que há substância no escuro.

```css
body::after {
  background-image: url("data:image/svg+xml, /* fractalNoise */ ");
  opacity: 0.025;
  position: fixed; inset: 0;
  pointer-events: none;
}
```

### 5.2 Dot Grid

Padrão de pontos no hero e seções principais — evoca blueprint, grid arquitetural, sistema estruturado.

```css
background-image: radial-gradient(rgba(255,255,255,0.065) 1px, transparent 1px);
background-size: 36px 36px;
```

### 5.3 Diagramas e Fluxos

O Sistema FLUXO™ deve ser representado visualmente como diagrama — não como lista. Setas, camadas, conexões. Parece software de infraestrutura, não slide de apresentação.

### 5.4 Motion

- Transições: `200–300ms ease`
- Hover em cards: `translateY(-2px)` sutil
- Glow em CTA ao hover: `box-shadow: 0 8px 32px rgba(201,162,39,0.25)`
- Nada exagerado, nada piscando — precisão, não entretenimento

### 5.5 Bordas e Superfícies

- Raio de borda: `10–12px` para cards, `6–8px` para botões
- Bordas sempre `1px solid #1C1C1C` — separação técnica, não decorativa
- Sem sombras exageradas — a profundidade vem do contraste de superfícies

### 5.6 O que evitar

- Gradientes coloridos
- Glows excessivos
- Visual cyberpunk / neon
- Sombras pesadas
- Ícones decorativos sem função
- Estética "marketing digital padrão"

---

## 6. Voz e Tom

### 6.1 Como a luminus fala

**Como:** quem entende exatamente onde o dinheiro está vazando.

Não como consultor que explica. Como operador que diagnostica.

### 6.2 Transmite

- Clareza
- Domínio
- Precisão
- Leitura estratégica
- Brutalidade prática

### 6.3 Evita

- Motivação vazia
- Marketing performático
- Buzzwords sem substância
- Linguagem corporativa artificial
- Entusiasmo de agência
- "Vamos juntos transformar seu negócio"

### 6.4 Princípios de escrita

- Frases curtas. Peso por palavra.
- Afirmações, não promessas
- Diagnostica antes de prescrever
- Fala do problema com precisão cirúrgica
- "A diferença é sistema" — simples e definitivo
- Nunca lista 5 dicas. Nunca usa "confira abaixo"

### 6.5 Exemplos de tom

| Evitar | luminus |
|---|---|
| "Transformamos seu negócio com estratégias inovadoras" | "Autoridade sem sistema vira conteúdo." |
| "Nossos especialistas te ajudam a crescer" | "A diferença é sistema." |
| "Resultados comprovados para o seu sucesso" | "Tem expert fazendo 1 milhão com menos audiência que você." |
| "Entre em contato para saber mais" | "Aplique para diagnóstico." |

---

## 7. Posicionamento

### 7.1 O que é a luminus

A luminus não é uma agência de tráfego.

A luminus constrói **arquiteturas de receita** para especialistas, criadores e negócios de autoridade que já possuem atenção — mas ainda operam sem sistema.

**Categoria:** Arquitetura de Receita.

### 7.2 A tese central

> Tem expert fazendo 1 milhão com menos audiência que você.
> A diferença é sistema.

### 7.3 A conexão escondida

Em física, **fluxo luminoso** é a medida total de luz que uma fonte consegue gerar e direcionar.

A empresa: **luminus.**
O mecanismo: **Sistema FLUXO™.**

Autoridade é a fonte. Sistema é o que transforma essa energia em luz dirigida — precisa, mensurável, escalável.

### 7.4 Taglines

**Principal:** `Arquitetura de receita.`
**Expandida:** `Sistemas de monetização para negócios de autoridade.`
**Com tese:** `Autoridade sem sistema vira conteúdo.`

### 7.5 O que a luminus não é

- Agência de tráfego
- Social media / gestão de posts
- Consultoria genérica
- Agência de lançamento 360
- Fornecedor de marketing avulso

### 7.6 Crenças da marca

1. Autoridade sem sistema vira conteúdo.
2. Marketing sem sistema é só barulho.
3. Crescimento sem infraestrutura gera caos.
4. Monetização é engenharia.
5. A maioria dos experts não precisa de mais audiência. Precisa de um sistema melhor.

### 7.7 Frases da marca

> Tem expert fazendo 1 milhão com menos audiência que você. A diferença é sistema.

> Autoridade sem sistema vira conteúdo.

> Crescimento sem infraestrutura gera caos.

> Marketing sem sistema é só barulho.

> Você não precisa de mais audiência. Precisa de um sistema melhor.

> A luminus constrói o sistema que transforma autoridade em receita previsível.

> Você já tem a fonte. Falta o sistema que dirige essa luz.

---

## 8. Vocabulário Proprietário

| Termo | Uso correto | Evitar |
|---|---|---|
| **Sistema FLUXO™** | A metodologia operacional da luminus | "método", "processo", "framework" |
| **Arquitetura de Receita** | Categoria da empresa | "agência", "consultoria", "gestão" |
| **Zonas de Conversão** | Pontos onde a decisão acontece no funil | "etapas do funil" |
| **Fluxo de Monetização** | Sequência aquisição→conversão→backend | "funil de vendas" genérico |
| **Infraestrutura de Receita** | O que a luminus constrói | "estratégia de marketing" |
| **FLUXO Essencial / Core / Scale** | Nomes dos planos — sempre com "FLUXO" | Plano 1, Plano 2, pacote básico |
| **Projetos de Implementação** | Escopo único separado do recorrente | "pacote avulso", "serviço pontual" |
| **Aplicação luminus** | O processo de entrada seletiva | "formulário de contato", "fale conosco" |
| **Diagnóstico** | A call gratuita pós-aplicação | "reunião", "call de vendas" |

---

## 9. Aplicações

### 9.1 Site

**Tema:** Dark (#080808) com accent dourado.
**Logo:** Versão branca no nav.
**CTA principal:** Fundo `#C9A227`, texto `#000000`, arredondado.
**Fontes:** Syne para headlines, Inter para body.
**Dot grid:** No hero, sutil.
**Grain overlay:** Em todo o body, opacity 0.025.

### 9.2 Instagram

Conteúdo deve parecer **documentos estratégicos**, não carrosséis de dicas.

- Fundo: preto ou grafite profundo
- Texto: branco
- Accent: dourado em labels e dados
- Tipografia: Syne para headline do slide, Inter para corpo
- Evitar: templates coloridos, emojis em excesso, molduras decorativas

### 9.3 Documentos comerciais

- Fundo: branco (versão impressão/PDF) ou escuro (versão digital)
- Logo: versão preta em documentos claros, versão branca em escuros
- Tipografia: Inter para todo o corpo
- Cor de destaque: `#C9A227` para títulos de seção e dados relevantes

### 9.4 Apresentações

- Slides: fundo `#080808`, texto branco
- Headlines: Syne 700
- Body: Inter 400
- Accent: dourado nos dados e frases de impacto
- Padrão: dot grid como background pattern em slides de abertura

### 9.5 Serviços — Estrutura Oficial

**Recorrentes — Sistema FLUXO™**

| Plano | Investimento | ICP |
|---|---|---|
| FLUXO Essencial | R$2.500/mês | R$30–50k/mês |
| FLUXO Core | R$3.500/mês | R$40–100k/mês |
| FLUXO Scale | R$4.800/mês | R$80–200k/mês |

Contrato: 90 dias. Renovação mensal automática. Mídia fora do fee.

**Projetos de Implementação**

| Projeto | Investimento |
|---|---|
| Projeto de Oferta | R$2.500–4.000 |
| Projeto de Landing Page | R$1.800–3.000 |
| Projeto de Tracking | R$1.200–1.800 |
| Projeto de Automação | R$2.000–3.000 |

### 9.6 Entrada de Clientes

**Aplicação luminus** — entrada seletiva, nem toda aplicação é aprovada.

```
Aplicação → Score interno → Call diagnóstico (30–45min, gratuita)
→ Proposta → Onboarding em até 7 dias
```

---

## 10. Transição — 7Funnels → luminus

| Elemento | Antes | Agora |
|---|---|---|
| Nome | 7Funnels | **luminus** |
| Escrita | 7FUNNELS / 7Funnels | **luminus** (caixa baixa) |
| Tagline | Sistemas de monetização... | **Arquitetura de receita.** |
| Categoria | Sistemas de monetização | **Arquitetura de receita** |
| Mecanismo | Sistema FLUXO™ | **Sistema FLUXO™** (mantém) |
| Planos | FLUXO Essencial/Core/Scale | **mantém** |
| Accent color | `#3B82F6` (azul) | **`#C9A227` (dourado)** |
| CTA | "Aplicar ao FLUXO™" | **"Aplicar à luminus"** |
| Domínio | — | luminus.com.br (a confirmar) |

---

*luminus — Brand Guide v1.0 · maio 2026*
*Documento master de identidade. Qualquer dúvida de aplicação, este arquivo é a referência.*
