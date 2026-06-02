# Status do Ecossistema Luminus

Atualizado em 2026-05-31.

## Visao geral

Estamos construindo o ecossistema Luminus/7Funnels como um sistema hibrido:

- Site publico para posicionamento, servicos, trabalhos e aplicacao.
- Area interna para operacao, CRM, processos, projetos, entregas e financeiro.
- Supabase como banco principal.
- Futuramente, modulo de aplicacao interna com pontos, CRM proprio mais robusto e dashboards de midia paga.

O foco atual deixou de ser apenas visual e virou produto operacional: o sistema ja conecta formulario, CRM, processos e pos-venda no banco.

## Decisoes importantes

- Banco escolhido: Supabase.
- Acesso atual: Server Actions usando `service_role` no servidor.
- UI: tema Luminus dark/glassmorphism com acento lime/gold, mantendo a identidade aplicada nas paginas.
- Rotas internas principais:
  - `/dashboard`
  - `/crm`
  - `/processos`
  - `/operacional`
  - `/clientes`
  - `/projetos`
  - `/entregas`
  - `/financeiro`
  - `/documentos`
- Rotas publicas principais:
  - `/`
  - `/servicos`
  - `/trabalhos`
  - `/aplicar`

## O que foi feito

### Site publico

- Home foi reorganizada para servir como porta de entrada da Luminus.
- `/servicos` virou a pagina principal de oferta.
- `/diogo` foi trocada conceitualmente para `/trabalhos`.
- `/trabalhos` passou a representar trabalhos, cases e provas sociais.
- Aplicamos o estilo futurista/glassmorphism mantendo as cores da Luminus.
- `/aplicar` existe como pagina de aplicacao.

### Supabase

- Projeto Supabase conectado via `.env.local`.
- Schema criado com tabelas principais:
  - `applications`
  - `leads`
  - `processes`
  - `process_runs`
  - `process_run_items`
  - `clients`
  - `projects`
  - `deliveries`
  - `contracts`
  - `receivables`
  - `ad_accounts`
  - `ad_daily_metrics`
- Grants ajustados para `service_role`.
- RLS esta ligado nas tabelas, mas o app interno usa service role no servidor por enquanto.

### Aplicacao e CRM

- `/aplicar` salva aplicacoes reais no Supabase.
- Ao aplicar, o sistema cria:
  - registro em `applications`
  - lead em `leads`
  - processo inicial em `process_runs`
  - checklist em `process_run_items`
- `/crm` le leads reais do banco.
- Fluxo comercial criado:
  - aprovar fit
  - marcar diagnostico
  - enviar proposta
  - fechar cliente
- `/crm/[id]` mostra detalhe do lead e processos vinculados.
- `/clientes` e `/clientes/[id]` agora tambem estao protegidas pelo login interno.

### Fechamento de cliente

Quando um lead e fechado no CRM, o sistema agora cria automaticamente:

- cliente em `clients`
- contrato em `contracts`
- projeto em `projects`
- 5 entregas iniciais em `deliveries`
- recebivel do mes 1 em `receivables`
- processo de onboarding em `process_runs`

Isso transforma o CRM em entrada real para a operacao.

### Processos

- `/processos` lista processos/SOPs.
- `/processos/[id]` mostra checklist funcional.
- Checkboxes persistem no Supabase.
- Processos podem ser criados automaticamente pelo fluxo de aplicacao/CRM.
- Ainda nao virou um Notion completo, mas a base operacional ja funciona.

### Operacional

- `/operacional` virou centro de controle do pos-venda.
- Agora puxa dados reais de projetos, entregas, contratos e recebiveis.
- Rotas operacionais foram marcadas como dinamicas para nao ficarem congeladas no build:
  - `/operacional`
  - `/projetos`
  - `/entregas`
  - `/financeiro`

### CRUD operacional completo - MVP

Foi implementado o primeiro CRUD real nas paginas:

#### `/projetos`

- Criar cliente.
- Criar projeto.
- Atualizar projeto:
  - status
  - risco
  - progresso
  - dono
  - prazo
  - proximo marco

#### `/entregas`

- Criar entrega vinculada a projeto/cliente.
- Atualizar entrega:
  - dono
  - status
  - risco
  - prazo
  - nota

#### `/financeiro`

- Criar contrato.
- Criar recebivel.
- Atualizar contrato:
  - produto
  - MRR
  - total contratado
  - status
  - proxima fatura
  - renovacao
- Atualizar recebivel:
  - descricao
  - tipo
  - valor
  - vencimento
  - status

### Detalhes de cliente e projeto

Foram criadas paginas de detalhe para transformar a operacao em fichas navegaveis:

#### `/clientes`

- Lista geral da carteira de clientes.
- Busca por cliente, produto, dono ou nota.
- Filtros por status e dono.
- Mostra MRR, receita aberta, entregas abertas e quantidade de projetos.
- Linka para `/clientes/[id]`.

#### `/clientes/[id]`

- Mostra dossie do cliente.
- Mostra metricas da conta:
  - status
  - MRR
  - entregas abertas
  - receita aberta/recebida
- Lista projetos do cliente.
- Lista entregas do cliente.
- Lista contratos.
- Lista recebiveis.
- Lista processos vinculados quando existirem.
- Permite editar cliente:
  - nome
  - produto
  - dono
  - status
  - notas

#### `/projetos/[id]`

- Mostra sala de operacao do projeto.
- Mostra progresso, risco, prazo, escopo e proximo marco.
- Lista entregas do projeto.
- Lista contratos e recebiveis do cliente vinculado.
- Lista processos vinculados quando existirem.
- Permite atualizar projeto:
  - status
  - risco
  - progresso
  - dono
  - prazo
  - proximo marco

### Processos minimamente funcionais

Sem virar Notion ainda, os processos agora estao minimamente funcionais:

- `/processos/[id]` mostra o SOP mestre.
- `/processos` agora busca SOPs do Supabase e usa a base antiga como fallback.
- Permite criar SOP direto em `/processos`.
- Permite editar SOP em `/processos/[id]`:
  - titulo
  - area
  - status
  - prioridade
  - dono
  - cadencia
  - fonte
  - saida esperada
  - checklist mestre
- Permite duplicar SOP em `/processos/[id]`.
- Permite criar execucao real do SOP no Supabase.
- A execucao pode ser vinculada a cliente ou projeto.
- Ao criar uma execucao, o checklist do template e persistido em `process_run_items`.
- Checkboxes continuam salvando no Supabase.
- Execucoes podem ser editadas:
  - titulo
  - dono
  - status
  - prazo
  - proximo passo
  - notas
- Itens das execucoes podem ter:
  - responsavel por item
  - vencimento por item
- Alteracoes revalidam as telas de processo e, quando vinculadas, a ficha do cliente/projeto.

### Feedback e estados vazios

Foi adicionado feedback simples para formularios operacionais:

- Actions redirecionam de volta com `?saved=...`.
- Paginas renderizam aviso verde de sucesso quando algo e criado/salvo.
- Formularios principais enviam `returnTo` para voltar ao lugar certo.
- Estados vazios foram adicionados nas telas principais para evitar aparencia de quebra quando nao houver dados.

Locais cobertos:

- `/clientes`
- `/projetos`
- `/entregas`
- `/financeiro`
- `/clientes/[id]`
- `/projetos/[id]`
- `/processos/[id]`

### Historico operacional simples

Foi criada a base de historico para cliente/projeto:

- Nova tabela `activity_logs` no schema Supabase.
- Nova tabela `operation_notes` para notas manuais de cliente/projeto.
- Logger server-side em `src/lib/activity-db.ts`.
- Registro automatico quando acontece:
  - cliente criado/editado
  - projeto criado/editado
  - entrega criada/editada
  - contrato criado/editado
  - recebivel criado/editado
  - execucao de processo criada/editada
- `/clientes/[id]` mostra a linha do tempo da conta.
- `/projetos/[id]` mostra a linha do tempo do projeto.
- `/clientes/[id]` permite criar notas manuais por tipo: nota, call, risco e combinado.
- `/projetos/[id]` permite criar notas manuais por tipo: nota, call, risco e combinado.
- O logger falha de forma silenciosa caso a tabela ainda nao tenha sido aplicada no Supabase remoto, para nao quebrar o uso atual.

### Arquivar sem destruir historico

Foi adicionado arquivamento operacional, sem deletar registros do banco:

- Cliente pode ser arquivado em `/clientes/[id]`.
- Projeto pode ser arquivado em `/projetos/[id]`.
- Entrega pode ser arquivada em `/entregas`.
- Contrato pode ser arquivado em `/financeiro`.
- Recebivel pode ser arquivado em `/financeiro`.
- Arquivar atualiza status e registra evento no historico.
- Totais operacionais ignoram itens cancelados/arquivados quando faz sentido:
  - entregas arquivadas nao contam como abertas
  - contratos cancelados nao contam MRR
  - recebiveis cancelados nao contam receita aberta

### Filtros de arquivados/cancelados

As telas operacionais agora escondem itens encerrados por padrao e permitem mostrar quando necessario:

- `/clientes`: ocultar/mostrar encerrados.
- `/projetos`: ocultar/mostrar arquivados.
- `/entregas`: ocultar/mostrar arquivadas.
- `/financeiro`: ocultar/mostrar cancelados.

### Painel diario em `/operacional`

`/operacional` deixou de ser apenas resumo e virou uma mesa diaria:

- Bloco `Mesa do dia` com entregas criticas e recebiveis urgentes.
- Bloco `Projetos em risco` para operacoes atrasadas, para hoje ou aguardando cliente.
- Bloco `Entregas criticas` com prazo/cliente/atraso.
- Bloco `Receita aberta` com recebiveis que ainda precisam acompanhamento.
- Tabelas finais mostram apenas projetos ativos e receita aberta, com links para cliente/projeto.
- Acoes rapidas foram adicionadas direto no painel:
  - projeto: retomar, marcar com cliente, concluir
  - entrega: em producao, com cliente, entregue
  - recebivel: confirmar, recebido, atrasado
- Essas acoes mudam status, revalidam telas relacionadas e registram historico.

### Navegacao interna

A sidebar interna agora expõe diretamente as ferramentas operacionais principais:

- `/operacional`
- `/clientes`
- `/projetos`
- `/entregas`
- `/financeiro`

Isso reduz a sensacao de que as ferramentas existem, mas ficam escondidas dentro do centro operacional.

### Decisao de arquitetura para dashboard de midia

O dashboard de Ads nao deve depender de integracao direta com Meta/Facebook.

Nova direcao:

- O Extractor atualiza metricas de Meta Ads em Google Sheets.
- Respondi ou outras fontes tambem podem entrar via Google Sheets/export planilha.
- O sistema deve importar as planilhas, normalizar os dados e salvar no Supabase.
- O dashboard deve ler do Supabase, nao da planilha em toda visualizacao.
- As fontes serao configuradas por cliente.
- Alguns clientes usarao apenas metricas de Ads; outros precisarao mesclar Ads + Respondi/formularios.

Modelo futuro recomendado:

- `data_sources`: configuracao da fonte por cliente.
- `data_sync_runs`: historico de sincronizacoes.
- `ad_daily_metrics`: metricas normalizadas de Ads.
- `form_responses`: respostas normalizadas de formularios/Respondi.
- `report_snapshots` ou camada agregada para metricas prontas por periodo.

Arquivos principais:

- `src/app/(internal)/operacional/actions.ts`
- `src/lib/activity-db.ts`
- `src/lib/notes-db.ts`
- `src/lib/operations-db.ts`
- `src/lib/process-db.ts`
- `src/app/(internal)/projetos/page.tsx`
- `src/app/(internal)/entregas/page.tsx`
- `src/app/(internal)/financeiro/page.tsx`
- `src/app/(internal)/operacional/page.tsx`
- `src/app/(internal)/clientes/[id]/page.tsx`
- `src/app/(internal)/clientes/page.tsx`
- `src/app/(internal)/projetos/[id]/page.tsx`
- `src/app/(internal)/processos/[id]/process-detail.tsx`
- `src/components/app-shell.tsx`
- `src/components/ui.tsx`
- `supabase/schema.sql`

## Validacoes feitas

Comandos rodados e aprovados:

```bash
npm run lint
npm run build
```

Tambem foi feita verificacao no navegador interno:

- `/projetos` renderiza com formularios.
- `/entregas` renderiza com formularios.
- `/financeiro` renderiza com formularios.
- Um `Salvar` real em `/entregas` foi testado e voltou sem erro.
- `/clientes/[id]` renderiza com formulario de edicao de cliente.
- `/clientes` renderiza com busca, filtros e dados reais.
- `/projetos/[id]` renderiza com dados reais do Supabase.
- `/processos/[id]` renderiza com formulario de criacao/edicao de execucao.
- Um `Iniciar execucao` real em `/processos/sop-onboarding-cliente` foi testado e voltou sem erro.
- Avisos de sucesso foram testados via `?saved=` em projetos, financeiro, cliente e processos.
- Filtros foram testados via query string em `/clientes`, `/projetos`, `/entregas` e `/financeiro`.
- Historico operacional: `npm run lint` e `npm run build` aprovados apos adicionar `activity_logs`, logger e timeline em cliente/projeto.
- Notas e arquivamento: `npm run lint` e `npm run build` aprovados apos adicionar `operation_notes`, formularios de nota e acoes de arquivar.
- Filtros de arquivados e painel diario `/operacional`: `npm run lint` e `npm run build` aprovados.
- Processos editaveis: `npm run lint` e `npm run build` aprovados apos transformar `/processos` em rota dinamica com criacao/edicao/duplicacao de SOP.
- Acoes rapidas em `/operacional`: `npm run lint` e `npm run build` aprovados apos adicionar mudanca rapida de status para projeto, entrega e recebivel.
- Navegacao interna atualizada para expor Projetos, Entregas e Financeiro diretamente na sidebar.

## Como testar agora

### Fluxo comercial ate operacao

1. Entrar em `/aplicar`.
2. Enviar uma aplicacao.
3. Ir para `/crm`.
4. Avancar o lead:
   - Aprovar fit
   - Marcar diagnostico
   - Enviar proposta
   - Fechar cliente
5. Verificar:
   - `/projetos`
   - `/entregas`
   - `/financeiro`
   - `/operacional`

### CRUD operacional

1. Em `/projetos`:
   - criar cliente
   - criar projeto
   - atualizar status/progresso/risco
2. Em `/entregas`:
   - criar entrega
   - mudar status para `Em producao`, `Revisao`, `Entregue`, etc.
3. Em `/financeiro`:
   - criar contrato
   - criar recebivel
   - marcar recebivel como `Confirmado` ou `Recebido`

### Detalhes

1. Entrar em `/clientes` para ver a carteira geral.
2. Buscar ou filtrar por status/dono.
3. Abrir `/clientes/[id]`.
4. Em `/projetos`, clicar no nome do projeto para abrir `/projetos/[id]`.
5. Em `/projetos`, `/entregas` ou `/financeiro`, clicar no cliente para abrir `/clientes/[id]`.
6. Em `/clientes/[id]`, editar produto, dono, status ou notas e salvar.
7. Em `/projetos/[id]`, editar status, risco, progresso ou marco e salvar.
8. Conferir o bloco `Historico` em `/clientes/[id]` e `/projetos/[id]`.
9. Criar uma nota manual em cliente/projeto e conferir se aparece em `Notas`.
10. Arquivar entrega/contrato/recebivel e conferir se o status muda sem apagar o registro.
11. Usar os filtros `Ocultar/Mostrar` arquivados/cancelados nas listas.
12. Entrar em `/operacional` e acompanhar mesa do dia, projetos em risco, entregas criticas e receita aberta.
12.1. Em `/operacional`, usar os botoes rapidos para mudar status de projeto, entrega e recebivel sem sair do painel.
13. Entrar em `/processos`, criar um SOP e abrir a tela de detalhe.
14. Em `/processos/[id]`, editar checklist/metadata do SOP ou duplicar o template.
15. Em uma execucao de processo, definir responsavel e vencimento por item do checklist.

### Processos

1. Entrar em `/processos`.
2. Abrir um SOP, exemplo `/processos/sop-onboarding-cliente`.
3. Criar uma execucao em `Nova execucao`.
4. Opcionalmente vincular a cliente/projeto.
5. Marcar checklist.
6. Editar status, dono, prazo, proximo passo ou notas da execucao.

## O que ainda falta

### 1. Autenticacao e seguranca

Prioridade alta.

- Trocar auth local simples por auth mais robusta.
- Criar papeis:
  - admin
  - comercial
  - operacao
  - financeiro
  - cliente/membro futuramente
- Revisar RLS/policies no Supabase.
- Rotacionar a `service_role`, porque a chave ja foi colada no chat.
- Garantir que a chave admin nunca va para o cliente/browser.

### 2. Melhorar UX do CRUD

O CRUD existe, mas ainda e MVP.

Melhorias:

- Modais/drawers em vez de formularios grandes na pagina.
- Estados vazios melhores.
- Filtros por cliente, dono, status e risco.
- Busca.
- Ordenacao por prazo/risco.
- Botao de excluir ou arquivar, com cuidado.

### 3. Paginas de detalhe

Base ja criada. Falta lapidar:

- notas separadas por data/autor
- acoes rapidas por detalhe
- abas ou layout menos carregado

### 4. Processos estilo Notion

Base minima ja existe e ja virou ferramenta operacional simples.

Ja feito:

- criar processo manualmente
- editar titulo, area, dono, prioridade e checklist
- duplicar SOP/template
- responsaveis por item
- vencimentos por item

Falta:

- comentarios por processo/run
- visao kanban
- visao calendario

### 5. Aplicacao interna com pontos

Ainda nao iniciado.

Ideia:

- tabela de membros/clientes
- missoes
- pontos
- progresso
- ranking ou score operacional
- recompensas/desbloqueios
- area do cliente no futuro

Possiveis tabelas:

- `members`
- `missions`
- `mission_completions`
- `points_ledger`
- `client_scores`

### 6. Dashboard de ads

Fundacao ja existe no schema:

- `ad_accounts`
- `ad_daily_metrics`
- `marketing_data_sources`
- `marketing_sync_runs`
- `marketing_lead_responses`
- `marketing_custom_metrics`

Decisao atual:

- Nao usar Meta Ads API direto como caminho principal.
- Usar Google Sheets como camada de entrada, alimentada por Extractor e/ou exports de ferramentas.
- Importar, normalizar e salvar no Supabase.

Feito:

- rota interna `/midia`
- cadastro de fontes Google Sheets por cliente
- importador manual MVP por CSV exportado do Sheets/Stract
- mapeamento flexivel de colunas comuns do Meta Ads/Stract, validado com exemplo Clube Carvao (`Campaign Name`, `Created Date`, `Spend (Cost, Amount Spent)`, `Results`, `CPM`, `Clicks`, `CTR`, `Action Leads`, `Reach`, `Frequency`, `Impressions`)
- importacao tambem pode tentar baixar o CSV direto da URL publica do Google Sheets cadastrada na fonte
- salvamento normalizado em `ad_daily_metrics`
- KPIs de investimento, receita, leads, CPL, CTR, CPC, CPM, ROAS e dinheiro no bolso
- graficos, campanhas, publicos, canais, regioes, criativos, dados normalizados, fontes, sync log e metricas personalizadas
- estrutura para respostas do Respondi/formularios

Falta:

- rodar o SQL novo no Supabase quando for usar dados reais
- criar sincronizacao automatica com Google Sheets depois das 20h
- criar importador especifico para Respondi/formularios
- mesclar Ads + Respondi quando fizer sentido por cliente
- filtros por periodo, canal e granularidade campanha/conjunto/anuncio
- alertas de performance

### 7. Automacoes e notificacoes

Falta criar alertas para:

- entrega vencendo
- entrega atrasada
- cliente aguardando resposta
- recebivel vencido
- follow-up comercial
- onboarding incompleto

## Proximo melhor passo

O proximo passo recomendado agora e testar o modulo `/midia` com uma planilha real:

1. Rodar o trecho novo do `supabase/schema.sql` no Supabase.
2. Abrir `/midia`.
3. Cadastrar uma fonte Meta Ads / Stract para um cliente.
4. Exportar/copiar CSV da planilha do Sheets.
5. Colar no importador manual e validar KPIs/campanhas.
6. Depois adicionar Respondi/formularios para cruzar leads/respostas com midia.

Seguranca/auth continua importante antes de uso externo, mas o proximo modulo de produto sera Dashboard de Ads por Sheets.

## Observacoes importantes

- O sistema ja esta em um ponto funcional, mas ainda nao esta pronto para usuarios externos.
- A parte interna usa service role no servidor, o que funciona para MVP local/interno, mas precisa endurecer antes de producao.
- Evitar expandir para muitos modulos antes de estabilizar projetos, entregas, financeiro e processos.
- A prioridade agora deve ser transformar o operacional em rotina diaria de trabalho.
