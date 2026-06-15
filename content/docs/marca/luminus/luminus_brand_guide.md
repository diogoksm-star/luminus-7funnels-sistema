# luminus â€” Brand Guide
### VersÃ£o 1.0 Â· Maio 2026

---

## Ãndice

1. [A Marca](#1-a-marca)
2. [Logo](#2-logo)
3. [Cores](#3-cores)
4. [Tipografia](#4-tipografia)
5. [Elementos Visuais](#5-elementos-visuais)
6. [Voz e Tom](#6-voz-e-tom)
7. [Posicionamento](#7-posicionamento)
8. [VocabulÃ¡rio ProprietÃ¡rio](#8-vocabulÃ¡rio-proprietÃ¡rio)
9. [AplicaÃ§Ãµes](#9-aplicaÃ§Ãµes)

---

## 1. A Marca

**luminus** nÃ£o Ã© uma agÃªncia de trÃ¡fego.

A luminus constrÃ³i arquiteturas de receita para especialistas, criadores e negÃ³cios de autoridade que jÃ¡ possuem atenÃ§Ã£o â€” mas ainda operam sem sistema.

A sensaÃ§Ã£o que a marca deve transmitir:

> "Esses caras enxergam exatamente onde o dinheiro estÃ¡ vazando."

NÃ£o:
- uma agÃªncia moderna
- uma startup com gradiente
- uma consultoria genÃ©rica
- uma empresa de guru de marketing

Sim:
- uma infraestrutura operacional de crescimento
- uma empresa que opera monetizaÃ§Ã£o como engenharia
- clareza dentro da escuridÃ£o

---

## 2. Logo

### 2.1 Anatomia

O logo Ã© composto por dois elementos:

**SÃ­mbolo â€” O Feixe**
Forma semicircular com 4 raios em cunha irradiando de um ponto de origem â€” evoca feixes de luz se expandindo. Ã‰ a visualizaÃ§Ã£o literal de *fluxo luminoso*: a quantidade de luz que uma fonte irradia. O mesmo conceito do Sistema FLUXOâ„¢ aplicado Ã  receita.

**Wordmark**
"luminus" em caixa baixa, tipografia arredondada e bold. Detalhe de assinatura: a estrela de 4 pontas (âœ¦) substitui o ponto do "i" â€” o momento preciso em que a luz aparece.

### 2.2 VersÃµes Oficiais

| VersÃ£o | Uso |
|---|---|
| **Preta** â€” sÃ­mbolo e wordmark pretos | Fundos brancos e claros |
| **Dourada** â€” sÃ­mbolo e wordmark dourados | Fundos brancos e claros (destaque) |
| **Branca** *(inverter a preta)* | Fundos escuros â€” uso principal no site e docs |
| **Dourada s/ fundo** | Elemento de destaque em superfÃ­cies escuras |

### 2.3 Arquivos disponÃ­veis

```
logos/
  Prancheta 1.png          â€” versÃ£o preta (PNG, alta res)
  Prancheta 1-100.jpg.jpeg â€” versÃ£o preta (JPEG)
  Prancheta 1_1.png        â€” versÃ£o dourada (PNG, alta res)
  Prancheta 1_1-100.jpg    â€” versÃ£o dourada (JPEG)
```

### 2.4 EspaÃ§o mÃ­nimo

Ãrea de proteÃ§Ã£o ao redor do logo = altura do sÃ­mbolo em todos os lados. Nunca comprimir, nunca encostar outros elementos.

### 2.5 Regras de uso

**Fazer:**
- Usar em fundos limpos (preto, branco, dourado)
- Manter proporÃ§Ãµes originais
- Usar a versÃ£o branca em aplicaÃ§Ãµes escuras
- Usar o sÃ­mbolo isolado como Ã­cone/favicon

**NÃ£o fazer:**
- Alterar cores fora das versÃµes oficiais
- Deformar ou reposicionar sÃ­mbolo e wordmark
- Adicionar sombras, gradientes ou efeitos
- Colocar sobre fundos com muito ruÃ­do visual
- Escrever "LUMINUS" em maiÃºsculas no wordmark â€” o logo Ã© caixa baixa

---

## 3. Cores

### 3.1 Paleta Principal

```
Preto            #000000   â€” background principal, identidade central
Preto profundo   #080808   â€” variaÃ§Ã£o digital
Dourado          #C9A227   â€” accent, Sistema FLUXOâ„¢, momentos de destaque
Branco           #FFFFFF   â€” texto sobre escuro, logo invertido
```

> **O dourado Ã© a luz.** NÃ£o Ã© decoraÃ§Ã£o â€” Ã© o elemento que representa o momento em que o sistema funciona, onde o FLUXO acontece. Usar com precisÃ£o, nÃ£o com generosidade.

### 3.2 Paleta Digital (Dark Theme â€” uso no site e docs)

```css
--bg:           #080808   /* fundo principal */
--surface:      #0D0D0D   /* cards, seÃ§Ãµes */
--surface-2:    #131313   /* hover states, elevaÃ§Ãµes */
--border:       #1C1C1C   /* separadores */
--border-light: #242424   /* bordas de interaÃ§Ã£o */
--text:         #FFFFFF   /* texto principal */
--muted:        #6B6B6B   /* texto secundÃ¡rio */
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
| Texto secundÃ¡rio | `#6B6B6B` |
| Bordas | `#1C1C1C` |
| CTA principal | `#C9A227` com texto `#000000` |
| Label / tag / eyebrow | `#C9A227` |
| Hover de superfÃ­cie | `#131313` |
| Ãcone accent | `#C9A227` |

### 3.4 ProibiÃ§Ãµes de Cor

- Sem azul corporativo (`#3B82F6` era da 7Funnels â€” aposentado)
- Sem gradientes coloridos
- Sem cores vibrantes em elementos de interface
- Dourado usado com parcimÃ´nia â€” perde forÃ§a quando usado em excesso
- Sem fundo branco como tema principal do site

---

## 4. Tipografia

### 4.1 FamÃ­lias

| Papel | FamÃ­lia | Peso | Uso |
|---|---|---|---|
| **Wordmark** | Typeface do logo (arredondada, bold) | ExtraBold/Black | Apenas no logo |
| **Display** | Syne | 700â€“800 | Headlines, hero, tÃ­tulos de seÃ§Ã£o |
| **Interface** | Inter | 300â€“600 | Body, labels, UI, documentos |

```css
--font-display: 'Syne', sans-serif;
--font-body:    'Inter', sans-serif;
```

### 4.2 Escala TipogrÃ¡fica

```css
h1:   clamp(2.75rem, 6.5vw, 5.25rem)  / weight 700  / letter-spacing -0.035em
h2:   clamp(1.875rem, 4vw, 3.25rem)   / weight 600  / letter-spacing -0.025em
h3:   1.125rem                         / weight 600  / letter-spacing -0.01em
body: 1rem                             / weight 400  / line-height 1.75
small: 0.6875rem                       / weight 600  / letter-spacing 0.12em / uppercase
```

### 4.3 Labels e Eyebrows

Labels de seÃ§Ã£o (ex: "Sistema FLUXOâ„¢", "Para quem") usam:
- `0.6875rem` / `font-weight 600` / `letter-spacing 0.12em` / `text-transform uppercase`
- Cor: `#C9A227` com ponto dourado antes `â€¢`

### 4.4 Regras

- Tracking negativo em headlines â€” cria densidade e peso
- Nunca usar fonte decorativa alÃ©m das definidas
- Syne para impacto visual, Inter para leitura
- ItÃ¡lico reservado para citaÃ§Ãµes e Ãªnfases conceituais

---

## 5. Elementos Visuais

### 5.1 Textura â€” Grain Overlay

RuÃ­do sutil sobre o background cria profundidade e materialidade. SensaÃ§Ã£o de que hÃ¡ substÃ¢ncia no escuro.

```css
body::after {
  background-image: url("data:image/svg+xml, /* fractalNoise */ ");
  opacity: 0.025;
  position: fixed; inset: 0;
  pointer-events: none;
}
```

### 5.2 Dot Grid

PadrÃ£o de pontos no hero e seÃ§Ãµes principais â€” evoca blueprint, grid arquitetural, sistema estruturado.

```css
background-image: radial-gradient(rgba(255,255,255,0.065) 1px, transparent 1px);
background-size: 36px 36px;
```

### 5.3 Diagramas e Fluxos

O Sistema FLUXOâ„¢ deve ser representado visualmente como diagrama â€” nÃ£o como lista. Setas, camadas, conexÃµes. Parece software de infraestrutura, nÃ£o slide de apresentaÃ§Ã£o.

### 5.4 Motion

- TransiÃ§Ãµes: `200â€“300ms ease`
- Hover em cards: `translateY(-2px)` sutil
- Glow em CTA ao hover: `box-shadow: 0 8px 32px rgba(201,162,39,0.25)`
- Nada exagerado, nada piscando â€” precisÃ£o, nÃ£o entretenimento

### 5.5 Bordas e SuperfÃ­cies

- Raio de borda: `10â€“12px` para cards, `6â€“8px` para botÃµes
- Bordas sempre `1px solid #1C1C1C` â€” separaÃ§Ã£o tÃ©cnica, nÃ£o decorativa
- Sem sombras exageradas â€” a profundidade vem do contraste de superfÃ­cies

### 5.6 O que evitar

- Gradientes coloridos
- Glows excessivos
- Visual cyberpunk / neon
- Sombras pesadas
- Ãcones decorativos sem funÃ§Ã£o
- EstÃ©tica "marketing digital padrÃ£o"

---

## 6. Voz e Tom

### 6.1 Como a luminus fala

**Como:** quem entende exatamente onde o dinheiro estÃ¡ vazando.

NÃ£o como consultor que explica. Como operador que diagnostica.

### 6.2 Transmite

- Clareza
- DomÃ­nio
- PrecisÃ£o
- Leitura estratÃ©gica
- Brutalidade prÃ¡tica

### 6.3 Evita

- MotivaÃ§Ã£o vazia
- Marketing performÃ¡tico
- Buzzwords sem substÃ¢ncia
- Linguagem corporativa artificial
- Entusiasmo de agÃªncia
- "Vamos juntos transformar seu negÃ³cio"

### 6.4 PrincÃ­pios de escrita

- Frases curtas. Peso por palavra.
- AfirmaÃ§Ãµes, nÃ£o promessas
- Diagnostica antes de prescrever
- Fala do problema com precisÃ£o cirÃºrgica
- "A diferenÃ§a Ã© sistema" â€” simples e definitivo
- Nunca lista 5 dicas. Nunca usa "confira abaixo"

### 6.5 Exemplos de tom

| Evitar | luminus |
|---|---|
| "Transformamos seu negÃ³cio com estratÃ©gias inovadoras" | "Autoridade sem sistema vira conteÃºdo." |
| "Nossos especialistas te ajudam a crescer" | "A diferenÃ§a Ã© sistema." |
| "Resultados comprovados para o seu sucesso" | "Tem negócio de autoridade prática fazendo 1 milhÃ£o com menos audiÃªncia que vocÃª." |
| "Entre em contato para saber mais" | "Aplique para diagnÃ³stico." |

---

## 7. Posicionamento

### 7.1 O que Ã© a luminus

A luminus nÃ£o Ã© uma agÃªncia de trÃ¡fego.

A luminus constrÃ³i **arquiteturas de receita** para especialistas, criadores e negÃ³cios de autoridade que jÃ¡ possuem atenÃ§Ã£o â€” mas ainda operam sem sistema.

**Categoria:** Arquitetura de Receita.

### 7.2 A tese central

> Tem negócio de autoridade prática fazendo 1 milhÃ£o com menos audiÃªncia que vocÃª.
> A diferenÃ§a Ã© sistema.

### 7.3 A conexÃ£o escondida

Em fÃ­sica, **fluxo luminoso** Ã© a medida total de luz que uma fonte consegue gerar e direcionar.

A empresa: **luminus.**
O mecanismo: **Sistema FLUXOâ„¢.**

Autoridade Ã© a fonte. Sistema Ã© o que transforma essa energia em luz dirigida â€” precisa, mensurÃ¡vel, escalÃ¡vel.

### 7.4 Taglines

**Principal:** `Arquitetura de receita.`
**Expandida:** `Sistemas de monetizaÃ§Ã£o para negÃ³cios de autoridade.`
**Com tese:** `Autoridade sem sistema vira conteÃºdo.`

### 7.5 O que a luminus nÃ£o Ã©

- AgÃªncia de trÃ¡fego
- Social media / gestÃ£o de posts
- Consultoria genÃ©rica
- AgÃªncia de lanÃ§amento 360
- Fornecedor de marketing avulso

### 7.6 CrenÃ§as da marca

1. Autoridade sem sistema vira conteÃºdo.
2. Marketing sem sistema Ã© sÃ³ barulho.
3. Crescimento sem infraestrutura gera caos.
4. MonetizaÃ§Ã£o Ã© engenharia.
5. A maioria dos negócio de autoridade práticas nÃ£o precisa de mais audiÃªncia. Precisa de um sistema melhor.

### 7.7 Frases da marca

> Tem negócio de autoridade prática fazendo 1 milhÃ£o com menos audiÃªncia que vocÃª. A diferenÃ§a Ã© sistema.

> Autoridade sem sistema vira conteÃºdo.

> Crescimento sem infraestrutura gera caos.

> Marketing sem sistema Ã© sÃ³ barulho.

> VocÃª nÃ£o precisa de mais audiÃªncia. Precisa de um sistema melhor.

> A luminus constrÃ³i o sistema que transforma autoridade em receita previsÃ­vel.

> VocÃª jÃ¡ tem a fonte. Falta o sistema que dirige essa luz.

---

## 8. VocabulÃ¡rio ProprietÃ¡rio

| Termo | Uso correto | Evitar |
|---|---|---|
| **Sistema FLUXOâ„¢** | A metodologia operacional da luminus | "mÃ©todo", "processo", "framework" |
| **Arquitetura de Receita** | Categoria da empresa | "agÃªncia", "consultoria", "gestÃ£o" |
| **Zonas de ConversÃ£o** | Pontos onde a decisÃ£o acontece no funil | "etapas do funil" |
| **Fluxo de MonetizaÃ§Ã£o** | SequÃªncia aquisiÃ§Ã£oâ†’conversÃ£oâ†’backend | "funil de vendas" genÃ©rico |
| **Infraestrutura de Receita** | O que a luminus constrÃ³i | "estratÃ©gia de marketing" |
| **FLUXO Essencial / Core / Scale** | Nomes dos planos â€” sempre com "FLUXO" | Plano 1, Plano 2, pacote bÃ¡sico |
| **Projetos de ImplementaÃ§Ã£o** | Escopo Ãºnico separado do recorrente | "pacote avulso", "serviÃ§o pontual" |
| **AplicaÃ§Ã£o luminus** | O processo de entrada seletiva | "formulÃ¡rio de contato", "fale conosco" |
| **DiagnÃ³stico** | A call gratuita pÃ³s-aplicaÃ§Ã£o | "reuniÃ£o", "call de vendas" |

---

## 9. AplicaÃ§Ãµes

### 9.1 Site

**Tema:** Dark (#080808) com accent dourado.
**Logo:** VersÃ£o branca no nav.
**CTA principal:** Fundo `#C9A227`, texto `#000000`, arredondado.
**Fontes:** Syne para headlines, Inter para body.
**Dot grid:** No hero, sutil.
**Grain overlay:** Em todo o body, opacity 0.025.

### 9.2 Instagram

ConteÃºdo deve parecer **documentos estratÃ©gicos**, nÃ£o carrossÃ©is de dicas.

- Fundo: preto ou grafite profundo
- Texto: branco
- Accent: dourado em labels e dados
- Tipografia: Syne para headline do slide, Inter para corpo
- Evitar: templates coloridos, emojis em excesso, molduras decorativas

### 9.3 Documentos comerciais

- Fundo: branco (versÃ£o impressÃ£o/PDF) ou escuro (versÃ£o digital)
- Logo: versÃ£o preta em documentos claros, versÃ£o branca em escuros
- Tipografia: Inter para todo o corpo
- Cor de destaque: `#C9A227` para tÃ­tulos de seÃ§Ã£o e dados relevantes

### 9.4 ApresentaÃ§Ãµes

- Slides: fundo `#080808`, texto branco
- Headlines: Syne 700
- Body: Inter 400
- Accent: dourado nos dados e frases de impacto
- PadrÃ£o: dot grid como background pattern em slides de abertura

### 9.5 ServiÃ§os â€” Estrutura Oficial

**Recorrentes â€” Sistema FLUXOâ„¢**

| Plano | Investimento | ICP |
|---|---|---|
| FLUXO Essencial | R$2.500/mÃªs | R$30â€“50k/mÃªs |
| FLUXO Core | R$3.500/mÃªs | R$40â€“100k/mÃªs |
| FLUXO Scale | R$4.800/mÃªs | R$80â€“200k/mÃªs |

Contrato: 90 dias. RenovaÃ§Ã£o mensal automÃ¡tica. MÃ­dia fora do fee.

**Projetos de ImplementaÃ§Ã£o**

| Projeto | Investimento |
|---|---|
| Projeto de Oferta | R$2.500â€“4.000 |
| Projeto de Landing Page | R$1.800â€“3.000 |
| Projeto de Tracking | R$1.200â€“1.800 |
| Projeto de AutomaÃ§Ã£o | R$2.000â€“3.000 |

### 9.6 Entrada de Clientes

**AplicaÃ§Ã£o luminus** â€” entrada seletiva, nem toda aplicaÃ§Ã£o Ã© aprovada.

```
AplicaÃ§Ã£o â†’ Score interno â†’ Call diagnÃ³stico (30â€“45min, gratuita)
â†’ Proposta â†’ Onboarding em atÃ© 7 dias
```

---

## 10. TransiÃ§Ã£o â€” 7Funnels â†’ luminus

| Elemento | Antes | Agora |
|---|---|---|
| Nome | 7Funnels | **luminus** |
| Escrita | 7FUNNELS / 7Funnels | **luminus** (caixa baixa) |
| Tagline | Sistemas de monetizaÃ§Ã£o... | **Arquitetura de receita.** |
| Categoria | Sistemas de monetizaÃ§Ã£o | **Arquitetura de receita** |
| Mecanismo | Sistema FLUXOâ„¢ | **Sistema FLUXOâ„¢** (mantÃ©m) |
| Planos | FLUXO Essencial/Core/Scale | **mantÃ©m** |
| Accent color | `#3B82F6` (azul) | **`#C9A227` (dourado)** |
| CTA | "Aplicar ao FLUXOâ„¢" | **"Aplicar Ã  luminus"** |
| DomÃ­nio | â€” | luminus.com.br (a confirmar) |

---

*luminus â€” Brand Guide v1.0 Â· maio 2026*
*Documento master de identidade. Qualquer dÃºvida de aplicaÃ§Ã£o, este arquivo Ã© a referÃªncia.*

