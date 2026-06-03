# Estado Atual do Ecossistema Luminus

Atualizado em: 2026-06-02

Este documento resume o que foi feito no ecossistema Luminus/7Funnels, o que ja esta funcional, o que foi publicado em producao e o que ainda falta para a proxima fase.

## Visao geral

O projeto deixou de ser apenas um site e virou um ecossistema operacional com quatro blocos principais:

- Site publico da Luminus.
- Sistema interno de operacao.
- Biblioteca/publicacao de relatorios.
- Base futura para dashboard de midia paga e dados vindos de planilhas.

O app principal fica em `sistema/`, foi construido em Next.js e esta conectado ao Supabase como banco principal.

## Repositorio e producao

- Repositorio GitHub: `https://github.com/diogoksm-star/luminus-7funnels-sistema`
- Dominio principal: `https://grupoluminus.com.br`
- Projeto Vercel: `sistema`
- Deploy atual: publicado em producao e aliasado para `grupoluminus.com.br`

Rotas importantes em producao:

- Site: `https://grupoluminus.com.br`
- Servicos: `https://grupoluminus.com.br/servicos`
- Trabalhos: `https://grupoluminus.com.br/trabalhos`
- Aplicacao: `https://grupoluminus.com.br/aplicar`
- Login interno: `https://grupoluminus.com.br/login`
- Relatorios: `https://grupoluminus.com.br/relatorios`
- Relatorio Clube Carvao: `https://grupoluminus.com.br/r/clube-carvao-2026-06-01`
- Forms Nativos Clube Carvao: `https://grupoluminus.com.br/api/relatorios/clientes/clube-carvao/2026-06-01/relatorio/forms-utm.html`

Observacao: foi decidido nao usar `relatorios.grupoluminus.com.br` agora, porque os relatorios ja funcionam no proprio dominio principal via `/r/`.

## Estrutura do produto

### Site publico

Rotas principais:

- `/`
- `/servicos`
- `/trabalhos`
- `/aplicar`

O que foi feito:

- Home reorganizada para funcionar como entrada da Luminus.
- `/servicos` definido como pagina principal de oferta.
- Antigo conceito de `/diogo` foi trocado para `/trabalhos`.
- `/trabalhos` virou area de trabalhos, cases e provas sociais.
- Estilo visual aplicado com dark/glassmorphism, mantendo as cores da Luminus.
- `/aplicar` virou entrada comercial integrada ao sistema.

### Area interna

Rotas internas principais:

- `/dashboard`
- `/operacional`
- `/crm`
- `/clientes`
- `/projetos`
- `/entregas`
- `/financeiro`
- `/processos`
- `/documentos`
- `/relatorios`
- `/midia`

O que foi feito:

- Login interno simples.
- Sidebar interna com navegacao para as ferramentas principais.
- Rotas internas protegidas.
- Operacional puxando dados reais do Supabase.
- CRUD minimo nas areas de clientes, projetos, entregas e financeiro.
- Paginas de detalhe para cliente e projeto.
- Historico operacional com logs e notas.
- Arquivamento sem destruir historico.
- Painel diario em `/operacional`.

## Supabase

Banco escolhido: Supabase.

Tabelas/base criadas ou previstas no schema:

- `applications`
- `leads`
- `clients`
- `projects`
- `deliveries`
- `contracts`
- `receivables`
- `processes`
- `process_runs`
- `process_run_items`
- `activity_logs`
- `operation_notes`
- `ad_accounts`
- `ad_daily_metrics`
- `marketing_data_sources`
- `marketing_sync_runs`
- `marketing_lead_responses`
- `marketing_custom_metrics`

Estado atual:

- Aplicacao salva no banco.
- CRM le e move leads.
- Fechamento de lead cria cliente, contrato, projeto, entregas, recebivel e onboarding.
- Processos e checklists persistem no banco.
- Operacional le projetos, entregas, contratos e recebiveis.

Ponto importante:

- O sistema ainda usa `service_role` no servidor para MVP interno.
- Antes de abrir para usuarios externos, precisa endurecer auth, roles e policies.

## CRM e aplicacao

Fluxo atual:

1. Usuario envia formulario em `/aplicar`.
2. Sistema cria `application`.
3. Sistema cria ou atualiza `lead`.
4. CRM mostra o lead em `/crm`.
5. Time move o lead pelo funil.
6. Ao fechar, o sistema cria a operacao inicial.

O que ja acontece ao fechar cliente:

- cria cliente
- cria contrato
- cria projeto
- cria entregas iniciais
- cria recebivel
- cria processo de onboarding

Isso transforma o CRM em entrada real da operacao.

## Operacional

Rotas:

- `/operacional`
- `/clientes`
- `/clientes/[id]`
- `/projetos`
- `/projetos/[id]`
- `/entregas`
- `/financeiro`

Funcionalidades ja feitas:

- Criar cliente.
- Criar projeto.
- Editar status, risco, progresso, dono, prazo e proximo marco de projeto.
- Criar entrega.
- Editar status, dono, risco, prazo e nota de entrega.
- Criar contrato.
- Criar recebivel.
- Editar contrato e recebivel.
- Arquivar cliente, projeto, entrega, contrato e recebivel.
- Filtros para mostrar/ocultar arquivados ou cancelados.
- Historico de alteracoes.
- Notas manuais por cliente/projeto.
- Painel diario com entregas criticas, receita aberta e projetos em risco.
- Acoes rapidas em `/operacional`.

Estado atual:

- Minimamente funcional para rotina interna.
- Ainda precisa ficar mais ergonomico, mas ja nao e apenas dashboard visual.

## Processos estilo Notion

Rotas:

- `/processos`
- `/processos/[id]`

O que foi feito:

- Lista de SOPs/processos.
- Criacao de SOP pelo sistema.
- Edicao de SOP.
- Checklist mestre.
- Duplicacao de SOP.
- Criacao de execucao real.
- Vinculo de execucao com cliente/projeto.
- Checkboxes persistindo no Supabase.
- Responsavel e vencimento por item.
- Edicao de execucao com status, dono, prazo, proximo passo e notas.

Estado atual:

- Funcional como SOP/checklist interno.
- Ainda nao e um Notion completo.

Falta para virar mais robusto:

- comentarios
- calendario
- kanban
- templates mais refinados
- permissoes por papel

## Documentos internos

Rotas:

- `/documentos`
- `/documentos/[slug]`

O que foi feito:

- Conteudos internos foram incorporados ao app.
- Documentos principais podem ser acessados no sistema.
- O deploy foi ajustado para incluir os documentos internos na Vercel.

Exemplos de documentos/base:

- PRD do ecossistema
- Manual operacional
- Brand guide
- Produtos e entregaveis
- Direcao de ICP e servicos
- Conteudos e referencias

## Relatorios

Rotas:

- `/relatorios`
- `/r/[slug]`
- `/api/relatorios/[...path]`

Decisao atual:

- Os relatorios ficam dentro do sistema.
- Cada relatorio pode ser publicado por slug em `/r/`.
- Nao precisa de subdominio separado para relatorios agora.
- A pasta `Relatorio/` dentro do app guarda os relatorios deployaveis.

Estrutura atual:

```txt
sistema/Relatorio/
  clientes/
    clube-carvao/
      2026-06-01/
        manifest.json
        relatorio/
          index.html
          forms-utm.html
```

Relatorio Clube Carvao:

- URL principal: `/r/clube-carvao-2026-06-01`
- HTML principal: `Relatorio/clientes/clube-carvao/2026-06-01/relatorio/index.html`
- HTML Forms: `Relatorio/clientes/clube-carvao/2026-06-01/relatorio/forms-utm.html`

O que foi ajustado:

- Relatorio publicado dentro do dominio principal.
- `/r/[slug]` virou iframe limpo, sem barra superior feia.
- Botao/link para Forms Nativos.
- Ajuste de cobrancas reais do Meta Ads com base no invoice.
- Remocao de estimativa errada de imposto no relatorio do Clube Carvao.
- Adicao de conciliacao de cobrancas pagas.
- Refinamento da tela Forms para focar em criativo, publico e leitura operacional.
- Reintroducao da tabela de respostas dos Forms Nativos.

Dados de cobranca do Clube Carvao usados:

- Gerenciador: `R$ 5.603,13`
- Cobranca real paga: `R$ 7.467,65`
- Diferenca: `R$ 1.864,52`
- Erro de cobranca identificado no invoice: `R$ 0,00`

Transacoes pagas:

- `31/05/2026` - MasterCard final `0119` - `R$ 1.208,52`
- `26/05/2026` - MasterCard final `0119` - `R$ 3.417,33`
- `13/05/2026` - Visa final `9092` - `R$ 2.841,80`

Forms Nativos:

- Foram restauradas as respostas/leads.
- A tabela mostra 195 leads capturados.
- Colunas principais:
  - lead
  - contato
  - campanha
  - publico
  - criativo
  - investimento
  - convidados
  - local
  - gastronomia
  - conhece

Scripts criados para relatorios:

- `scripts/apply-meta-tax-to-reports.mjs`
- `scripts/apply-clube-carvao-billing.mjs`
- `scripts/refine-clube-carvao-forms-report.mjs`
- `scripts/add-clube-carvao-form-responses.mjs`

## Dashboard de midia paga

Rota:

- `/midia`

Decisao estrategica:

- Nao usar integracao direta com Meta Ads API como caminho principal.
- O Extractor/Stract atualiza dados em Google Sheets.
- O sistema deve importar as planilhas, normalizar e salvar no Supabase.
- O dashboard deve ler do Supabase.

Fluxo desejado:

1. Cliente tem uma planilha Google Sheets atualizada pelo Extractor/Stract.
2. Quando a planilha atualizar, o sistema importa os dados.
3. Os dados sao normalizados por cliente/fonte.
4. Supabase armazena metricas.
5. Dashboard mostra KPIs, campanhas, publicos, criativos, regioes e comparativos.
6. Para alguns clientes, os dados de Forms/Respondi tambem entram por planilha.
7. O dashboard cruza Ads + Forms quando fizer sentido.

O que ja foi pensado/rascunhado:

- fontes por cliente
- importacao via CSV/Sheets
- metricas de Ads
- respostas de formularios
- metricas customizadas, como `dinheiro no bolso = retorno - gastos`
- sync logs

Estado atual:

- Base conceitual pronta.
- Rota `/midia` existe.
- Ainda nao e prioridade imediata enquanto os relatorios MVP precisam rodar bem.

## Validacoes feitas

Comandos usados durante a fase:

```powershell
npm run lint
npm run build
```

Ultimas validacoes:

- `npm run lint`: aprovado.
- `npm run build`: aprovado.
- Deploy Vercel: aprovado.
- `https://grupoluminus.com.br/r/clube-carvao-2026-06-01`: status 200.
- Relatorio Forms: status 200.
- Secao `Respostas dos Forms Nativos`: presente em producao.
- Leads de teste conferidos em producao:
  - `Nivaldo Baldo`
  - `Patricia Rocchetti`

Ultimo commit relevante:

- `ee59903 Restore Clube Carvao form responses`

## O que falta agora

### Prioridade 1: deixar o MVP de relatorios redondo

- Padronizar como cada cliente/periodo entra na pasta `Relatorio/`.
- Criar uma rotina clara para gerar novo relatorio.
- Separar fontes privadas de arquivos publicados.
- Padronizar manifestos.
- Garantir que cada relatorio tenha:
  - principal
  - dados de trafego
  - forms/leads quando existir
  - cobrancas reais quando existir invoice
  - link publico final

### Prioridade 2: melhorar relatorio do Clube Carvao

- Conferir visual final da tabela de Forms.
- Melhorar leitura por criativo e publico.
- Ajustar qualquer termo que pareca qualificacao automatica demais.
- Garantir que o relatorio principal e Forms conversem bem.

### Prioridade 3: organizar pipeline de relatorios com IA

O fluxo correto nao e o usuario montar HTML manualmente. O usuario deve apenas baixar/organizar as fontes, e a IA gera o relatorio.

Fluxo definido:

1. Criar o espaco do relatorio com `npm run relatorio:preparar`.
2. Colocar arquivos brutos em `../Relatorio/clientes/{cliente}/{periodo}/fontes/`.
3. Pedir para a IA gerar o relatorio usando aquela pasta.
4. A IA le as fontes, interpreta os dados e cria `relatorio/index.html`.
5. Quando houver Forms/Respondi, a IA cria tambem paginas complementares, como `forms-utm.html`.
6. A IA copia os HTMLs finais para `sistema/Relatorio/...`, onde ficam os arquivos publicaveis.
7. Validar com `npm run lint` e `npm run build`.
8. Commitar, subir no GitHub e publicar na Vercel.

Script criado:

- `scripts/prepare-ai-report.mjs`

Comando:

```powershell
npm run relatorio:preparar -- --cliente="Nome do Cliente" --data="2026-06-30" --periodo="01/06/2026 a 30/06/2026"
```

O script cria automaticamente:

- pasta privada com `fontes/`
- pasta privada de `relatorio/`
- `manifest.json`
- `briefing-ia.md`
- estrutura publicavel dentro de `sistema/Relatorio/`

### Prioridade 4: seguranca e auth

Antes de abrir para clientes ou equipe grande:

- trocar auth simples por auth mais robusta
- criar papeis
- revisar policies/RLS
- garantir que `service_role` nunca va para browser
- rotacionar chaves sensiveis que ja foram expostas em conversa

### Prioridade 5: operacional

O operacional ja e funcional, mas ainda precisa lapidar:

- UX mais leve
- modais/drawers para formularios
- filtros melhores
- busca melhor
- ordenacao por risco/prazo
- notificacoes e alertas

### Prioridade 6: dashboard de Ads

Quando voltar para midia:

- definir planilha modelo do Stract/Extractor
- definir planilha modelo de Forms/Respondi
- normalizar colunas
- salvar tudo no Supabase
- montar graficos e filtros reais
- criar sync automatico depois das 20h

## Como testar o que existe

### Site

```txt
https://grupoluminus.com.br
https://grupoluminus.com.br/servicos
https://grupoluminus.com.br/trabalhos
https://grupoluminus.com.br/aplicar
```

### Sistema interno

```txt
https://grupoluminus.com.br/login
https://grupoluminus.com.br/operacional
https://grupoluminus.com.br/crm
https://grupoluminus.com.br/clientes
https://grupoluminus.com.br/projetos
https://grupoluminus.com.br/entregas
https://grupoluminus.com.br/financeiro
https://grupoluminus.com.br/processos
https://grupoluminus.com.br/documentos
https://grupoluminus.com.br/relatorios
```

### Relatorios

```txt
https://grupoluminus.com.br/r/clube-carvao-2026-06-01
https://grupoluminus.com.br/api/relatorios/clientes/clube-carvao/2026-06-01/relatorio/forms-utm.html
```

## Resumo executivo

O ecossistema Luminus ja tem:

- site publico estruturado
- aplicacao comercial
- login interno
- CRM
- operacional
- clientes/projetos/entregas/financeiro
- processos/checklists
- documentos internos
- relatorios publicados
- deploy em dominio proprio
- Supabase como base

O ponto mais forte agora e que o projeto ja saiu da fase "bonito mas solto" e virou uma ferramenta que conecta oferta, aplicacao, CRM, operacao e relatorios.

O proximo movimento mais sensato e estabilizar o MVP de relatorios, porque ele ja e uma entrega real para cliente e vai servir como ponte natural para o futuro dashboard de Ads.
