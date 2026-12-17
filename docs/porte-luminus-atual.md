# Porte da versão local luminus

## Origem e base

Destino: `diogoksm-star/luminus-7funnels-sistema`, base `master`, commit
`8a032f19179cd9751235dcf1b54b44121b4e3052`.
A fonte foi inspecionada somente por leitura em
`C:\Users\diogo\Desktop\7funnels\luminus\sistema` (junction; Git resolve para
`C:/Users/diogo/Desktop/MAHINA_DIGITAL/02-sites-e-apps/luminus`).
O HEAD da fonte e o remoto tinham a mesma base; as customizações estavam sem commit.
O checkout Orca estava limpo antes do porte, em branch separada de `master`.

## Incluído

- As alterações dos arquivos rastreados de `src`, exceto o bypass de autenticação
  e a leitura do armazenamento JSON local. Inclui acentuação, catálogo, responsáveis,
  modelos de operação, recomendações comerciais e home direcionada para `/entregas`.
  Visitantes sem sessão continuam sendo direcionados ao login.
- Os sete componentes novos de Kanban/5W2H: cartões, matriz, filtros, modais,
  notas estruturadas, briefing e assistente de estruturação.
- As novas mutações de entregas foram adaptadas para o Supabase existente:
  autenticação dentro das actions, status/risco canônicos, datas ISO válidas,
  preservação de vínculos cliente/projeto, ID retornado pelo banco e erros propagados.
  A interface só confirma mudanças depois da persistência.
- Testes locais de autenticação, normalização e notas, smoke de navegação e CI
  de testes, lint e build. Nenhum teste utiliza credenciais ou banco de produção.

## Excluído e preservado

- `data/local-deliveries.json` e toda a pasta `data/`: dados operacionais privados,
  sem cópia, importação ou migração. A pasta foi adicionada ao `.gitignore`.
- `src/lib/local-store.ts` e a dupla gravação Supabase/JSON: não são adequados
  à persistência em hospedagem com filesystem efêmero e criavam duas fontes de dados.
  Em modo sem Supabase, a interface mostra os dados de demonstração de código;
  gravações exigem configuração de banco e falham explicitamente quando ausente.
- O bypass da fonte em `src/proxy.ts` não foi portado. O proxy permanece idêntico
  ao da base, exigindo sessão também em localhost e em desenvolvimento.
- Os 31 MP4s ausentes na fonte continuam intactos no Git.
- Os relatórios não rastreados de agosto e os dois geradores Python específicos
  de clientes não foram portados: contêm conteúdo operacional e referências locais.
- As cinco alterações em scripts de relatório apenas redirecionavam caminhos para
  a estrutura particular de pastas do computador; foram deixadas fora.
- Não houve mudanças no schema, exclusões de registros, migrações ou consolidação.
  `clients` e `ad_accounts` são modelos operacionais e foram preservados.
  Não existe fluxo de tenants/subcontas neste projeto para remover.
- A action nova de exclusão física de entregas da fonte não foi portada; os fluxos
  de arquivamento existentes continuam disponíveis na operação.

## Limites da versão portada

O assistente usa regras locais e um prompt copiável; não integra um modelo de IA.
As customizações comerciais da fonte usam Retainer de Operação, Coprodução de
Crescimento e Sprint de Implementação. Este PR preserva essas alterações do owner;
a harmonização com o documento de posicionamento FLUXO deve ser revisada antes
de publicação. Não reescreve produtos ou contratos já persistidos; o fechamento
de leads com os nomes históricos mantém o preço e o escopo anteriores.

Não foram copiados `.env`, bancos ou segredos. A autenticação preexistente ainda
depende de configurar credenciais e segredo reais na produção.
Não houve merge, deploy ou release formal.

## Validação

- `npm test`: testes sem acesso a banco (sessão, hosts/ambientes, ações negadas,
  persistência canônica simulada, erros de storage, datas e round-trip 5W2H).
- `npm run lint`: sem erros; os dois avisos de imagens da página de modelagem
  já existiam na base.
- `npm run build`: compilação e geração das 37 páginas concluídas sem env de banco.
- `node scripts/smoke-local.mjs`: exige build rodando na porta 3107, credenciais
  padrão somente no checkout isolado e browser Playwright (Edge no Windows).
  Não envia mutações; verifica login, Kanban, matriz e formulário.
- `npm audit --omit=dev`: 7 vulnerabilidades (2 moderadas, 4 altas, 1 crítica),
  incluindo `next`, `postcss` e `sharp`; dependências/lockfile não foram alterados
  neste porte. Uma atualização de segurança separada é necessária antes de lançar.

O workflow `Validate` executa somente validações, sem etapas de publicação.
