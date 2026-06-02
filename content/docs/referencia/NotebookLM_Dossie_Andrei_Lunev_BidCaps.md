# Dossie Andrei Lunev - Bid Caps, Tegra e Creative Volume

Arquivo consolidado para NotebookLM.

Origem: `Dossie_Andrei_Lunev_BidCaps.html`, `Curso_BidCaps_Andrei_Lunev.md` e `Andrei_Lunev_Guia_Completo_Meta_Ads.md`.

Atualizado em 14/05/2026.

Observacao importante: este material nao e uma transcricao oficial de Andrei Lunev. E uma organizacao didatica do playbook publico atribuido a Andrei Lunev/Tegra, combinada com fundamentos de Meta Ads, leilao, unit economics, diagnostico e producao criativa com IA. Alguns dados de LinkedIn/X podem exigir login nas fontes primarias; quando a informacao veio de indice publico, espelho ou fonte secundaria, isso esta marcado.

---

## 1. Resumo executivo

Andrei Lunev, PhD, aparece publicamente associado a Tegra, uma operacao/agencia focada em DTC, Google Ads, Meta Ads, email marketing, automacoes e IA. O posicionamento publico de Andrei/Tegra gira em torno de uma tese central:

Com Bid Caps, CPA vira a constante; spend vira a variavel.

Isso significa que a conta nao deve tentar gastar o mesmo volume todos os dias independente do leilao. A logica e comprar quando a matematica fecha e segurar quando o leilao esta caro, a oferta esta fraca, o criativo nao conecta ou o funil nao converte.

O playbook atribuido a Andrei combina quatro pilares:

1. Bid Caps ou cost controls para controlar risco de CPA.
2. Volume criativo muito acima da media do mercado.
3. Estrutura de conta simples, geralmente com poucas campanhas, CBO e broad.
4. Automacao/IA para pesquisa, criativos, landing pages, feeds, upload e leitura de performance.

O objetivo nao e "hackear a Meta". O objetivo e construir uma maquina onde a Meta receba opcoes suficientes de criativos e funis, mas com restricoes economicas claras.

---

## 2. Perfil publico de Andrei Lunev

Informacoes indexadas publicamente mostram Andrei Lunev, PhD, associado a Tegra, Los Angeles, California, com 2K+ seguidores e 500+ conexoes no LinkedIn. O perfil indexado tambem associa Andrei a Lomonosov Moscow State University (MSU).

A pagina da Tegra no LinkedIn descreve a empresa como Marketing Services, posicionada em DTC x Google x Meta x AI. A empresa afirma trabalhar com marcas DTC de 7 a 9 digitos por meio de geracao massiva de conteudo com IA e automacoes. Tambem menciona ferramentas internas conectadas as APIs do Google e da Meta para deploy de anuncios e otimizacao com algoritmos quant e IA.

The Org lista Andrei como Partner and Growth Strategist na Tegra e adiciona informacoes secundarias: PhD em Computational Mathematics and Cybernetics e mestrado em Mathematics and Computer Science, ambos pela Lomonosov Moscow State University. Como essa informacao veio de fonte secundaria, deve ser tratada como "a validar" se o objetivo for publicacao formal.

No podcast The Andrew Faris Podcast, Andrei Lunev e Ruslan Galba aparecem como cofundadores da Tegra.Co, uma agencia que escala marcas DTC com Meta Ads, Google Ads e email marketing. A pauta do episodio inclui AI, machine learning, manual bidding, cost controls e ferramentas customizadas.

---

## 3. Matriz de evidencias

### Validado por fontes publicas ou indexadas

- Andrei Lunev aparece associado a Tegra e MSU no LinkedIn indexado.
- Tegra se posiciona como DTC x Google x Meta x AI.
- Tegra menciona ferramentas internas conectadas a Google e Meta APIs.
- O podcast de Andrew Faris com Andrei Lunev e Ruslan Galba aborda Meta Ads, Google Ads, AI, machine learning e manual bidding.
- Posts publicos espelhados do X mostram Andrei defendendo Bid Caps, CBO, broad, volume criativo e bids iniciais inflados.
- O artigo de Ruslan Galba no Medium resume teses como Bid Caps, second-price auction, timing, creative volume e media buyer como creative strategist.
- Newsletter Workspace6 cita a estrutura "Battle-Tested Bid Caps Account Structure" de Andrei.

### Fontes secundarias ou a validar

- PhD especifico em Computational Mathematics and Cybernetics: aparece no The Org, mas precisa validacao direta se for usado como claim formal.
- Claims de $100K+/dia e $800K+/mes usando Bid Caps: aparecem em posts/arquivo local, mas precisam link direto, print ou fonte primaria preservada.
- "Toilet Mike" como framework de avaliacao criativa: aparece no documento local, mas busca publica direta nao achou fonte primaria. Deve ser mantido como ferramenta didatica ate validacao.

---

## 4. A tese central do playbook

O playbook publico atribuido a Andrei e simples na superficie:

1. Usar Bid Caps como restricao de risco.
2. Produzir volume criativo muito acima da media.
3. Deixar o algoritmo escolher onde gastar.
4. Aceitar que gasto diario seja variavel.
5. Julgar a conta por unit economics, nao por vaidade de spend.

No Highest Volume, o anunciante tenta gastar o orcamento todos os dias e aceita que o CPA acompanhe a demanda do leilao. Em Bid Cap, o anunciante define uma restricao economica e aceita que o spend acompanhe a qualidade do leilao.

O raciocinio operacional e:

- Leilao bom: a conta gasta.
- Leilao caro: a conta segura.
- Oferta fraca: corrigir funil, AOV, margem ou proposta.
- Falta de volume criativo: aumentar opcoes de angles, hooks e execucoes.

A regra mae do playbook:

Se a conta nao gasta, isso pode ser informacao, nao fracasso. O trabalho e descobrir se o gargalo e bid, criativo, oferta, tracking ou matematica.

---

## 5. O que e Bid Cap

Bid Cap nao e budget cap.

Budget cap responde: quanto posso gastar no periodo?

Bid Cap responde: qual o maximo que aceito a Meta ofertar nos leiloes?

Na interface/API da Meta, Bid Cap aparece como `LOWEST_COST_WITH_BID_CAP`: o sistema tenta buscar resultados, mas com um teto de lance. A propria Meta posiciona Bid Cap como opcao avancada para anunciantes que conseguem calcular bids com base em taxa de conversao esperada, valor marginal e modelos internos.

Bid Cap e um filtro de leilao. A Meta participa dos leiloes onde acredita que consegue comprar dentro do limite economico definido pelo anunciante. Se o mercado esta caro, a campanha pode subentregar.

Bid Cap nao e garantia de CPA. O CPA reportado pode ficar acima ou abaixo do bid por causa de atraso de conversao, atribuicao, CVR, mix de criativos, CPM e qualidade de sinal.

### Bid nao e CPA

O Bid Cap e um limite de competicao no leilao. O CPA final depende de:

- CPM ou custo de impressao.
- CTR ou probabilidade de clique.
- CVR ou probabilidade de compra/lead.
- Qualidade e relevancia do criativo.
- Qualidade da landing page.
- AOV, margem e payout.
- Competicao do momento.
- Qualidade do tracking e evento de conversao.

Formula conceitual:

```text
eCPA esperado = custo esperado de trafego / probabilidade esperada de conversao
```

Se o criativo melhora CTR, a landing melhora CVR ou a oferta aumenta AOV, a conta consegue competir melhor. Se o payout, AOV ou margem sao ruins, o Bid Cap apenas revela o problema mais cedo.

---

## 6. Bid Cap vs Cost Cap vs Highest Volume

### Highest Volume / Lowest Cost

Logica: Meta tenta gastar o orcamento e trazer o maior volume possivel.

Risco: CPA explode em dias ruins ou ao escalar.

Uso recomendado: coleta de sinal, contas sem restricao forte ou quando volume importa mais que controle.

### Cost Cap / Cost per Result Goal

Logica: Meta mira um custo medio por resultado.

Risco: pode flexibilizar bids para perseguir media; pode gastar acima/abaixo no curto prazo.

Uso recomendado: equilibrio entre escala e eficiencia.

### Bid Cap

Logica: Meta nao deve ultrapassar o lance maximo definido.

Risco: subentrega ou zero spend se o cap for irrealista.

Uso recomendado: margem rigorosa, alto volume criativo e aceitacao de spend variavel.

### Minimum ROAS

Logica: Meta otimiza para valor minimo de retorno.

Risco: depende de dados confiaveis de valor.

Uso recomendado: e-commerce com variacao real de AOV/LTV.

---

## 7. Quando usar Bid Caps

Bid Caps fazem sentido quando:

- O CPA maximo real e conhecido.
- A oferta ja converte ou ha tese forte de conversao.
- Pixel/CAPI e eventos estao minimamente confiaveis.
- Existe capacidade de produzir muito criativo.
- O time aceita que dias ruins gastem pouco.
- O objetivo e proteger margem, nao forcar volume.

Bid Caps sao perigosos quando:

- A conta e nova e nao tem nenhuma leitura de conversao.
- A oferta ainda nao foi validada.
- A landing page converte mal.
- O volume criativo e baixo.
- O time entra em panico quando a campanha nao gasta.
- Tracking esta ruim, duplicado ou inconsistente.

Andrei defende usar Bid Caps desde o Dia 1, mas com bids inflados, como 1,5x a 2x o CPA alvo, para emular o comportamento inicial do auto bidding sem perder totalmente a protecao do cap. Essa tese e mais agressiva do que a recomendacao conservadora comum do mercado, que geralmente prefere comecar em Highest Volume ate juntar sinal.

---

## 8. Estrutura geral de conta

Pelos posts publicos, a estrutura mental do Andrei/Tegra e:

1. Poucas campanhas.
2. CBO como base.
3. Broad como padrao.
4. Bid Caps ou Cost Controls no core.
5. Volume criativo para preencher lacunas de spend.
6. Evitar segmentacoes que canibalizam o broad.
7. Automacao/IA para pesquisa, criativos, landing pages, feeds e upload.

Estrutura inicial sugerida:

```text
Campanha 1 - Prospecting Broad Bid Cap
  Ad set 1 - Broad / Purchase / janela definida
    10-50 ads ativos
    Bid inicial: 1,5x a 2x CPA alvo
    Budget CBO alto o suficiente para nao ser o gargalo

Campanha 2 - Retargeting, se fizer sentido
  Usar apenas se houver volume e risco de overlap controlado

Campanha 3 - Experimentos especificos
  Apenas quando houver razao de negocio clara
```

O ponto nao e copiar uma quantidade fixa de ads por ad set. O ponto e que a estrutura da conta deve ser simples o bastante para o algoritmo concentrar sinal e rica o bastante em criativos para encontrar compradores em momentos diferentes do leilao.

### Cuidado com campanhas de interesse

Segundo post publico de Andrei, campanhas de interesse podem capturar os compradores mais obvios e deixar o broad com audiencia pior. Como Bid Caps dependem da estimativa de eCPA, o broad pode reduzir entrega quando o pool remanescente parece caro demais.

Acao sugerida:

- Preferir broad + Bid Caps como core.
- Usar interesse apenas com razao clara de produto/mercado.
- Evitar duplicar funis que brigam pelo mesmo comprador.

---

## 9. Setup de uma conta do zero

### Passo 1: calcular CPA maximo

Preencher:

```text
AOV:
Margem bruta:
Custos variaveis:
Taxa de reembolso/chargeback:
CPA break-even:
CPA alvo:
Bid inicial:
```

Formula simples:

```text
CPA break-even = (AOV x margem bruta) - custos variaveis - reserva de risco
```

Exemplo:

- AOV: $80
- Margem bruta: 60%
- Margem bruta por pedido: $48
- Custo logistico/operacional: $8
- CPA maximo sustentavel: $40

Nesse caso, um target de CPA de $25 pode ser desejavel, mas o teto economico real talvez esteja perto de $40. Se o Bid Cap for baixo demais, a Meta pode simplesmente nao encontrar leiloes suficientes.

### Passo 2: escolher bid inicial

Modelo atribuido a Andrei:

```text
Bid inicial = 1,5x a 2x CPA alvo
```

Exemplo:

```text
CPA alvo: $40
Bid inicial: $60 a $80
```

Por que inflar no inicio:

- Para nao matar entrega antes de a conta ter sinal.
- Para aproximar o comportamento de auto bidding.
- Para descobrir se existe volume de leilao disponivel.
- Para depois apertar o bid com dados reais.

### Passo 3: subir volume criativo

Minimo operacional:

- 30 a 50 criativos se a conta e pequena.
- 100+ criativos se ha capacidade de producao.
- Variacoes reais de angulo, hook, formato e promessa.

Nao vale contar troca de cor, fonte ou botao como novo criativo estrategico.

### Passo 4: observar 48-72h

Nao julgar Bid Caps pelas primeiras 3 horas.

Observar:

- Spend.
- CPA.
- Compras/leads.
- CTR.
- CPC.
- CVR.
- CPM.
- Distribuicao de spend por criativo.
- Comentarios e reacao qualitativa.

### Passo 5: apertar ou soltar o bid

Leitura das primeiras 72h:

- Gasta bem e CPA abaixo do alvo: ha leilao bom. Manter, observar ou reduzir bid levemente.
- Gasta pouco e CPA bom: cap seletivo, mas matematica fecha. Adicionar criativos antes de mexer agressivamente no bid.
- Nao gasta nada: bid baixo, tracking ruim, CVR fraco ou falta de sinal. Validar evento/LP, subir bid 20-30% em teste controlado e adicionar angles.
- Gasta muito e CPA alto: bid alto demais ou criativo/oferta ruim. Reduzir bid, cortar perdedores e revisar funil.
- Spend instavel mas CPA bom: funcionamento normal. Nao entrar em panico.

---

## 10. Operacao diaria

O operador de Bid Caps precisa ler a conta por gargalos. A pergunta nao e apenas "por que nao gastou?". A pergunta correta e: qual parte da equacao impediu a Meta de comprar?

Rotina da manha:

1. Checar se a conta gastou.
2. Separar campanhas por: gastou bem, gastou pouco, nao gastou.
3. Ver CPAs e nao apenas spend.
4. Ver quais criativos puxaram spend.
5. Ver se o problema esta dentro ou fora do Ads Manager.

Perguntas certas:

- O bid esta abaixo do mercado?
- O criativo tem CTR suficiente?
- A landing converteu pior que a media?
- O AOV caiu?
- Houve problema de estoque?
- O evento de compra/lead esta chegando?
- Algum publico/campanha esta roubando os melhores compradores?

Rotina de criativos:

- Novos hooks.
- Novos angles.
- Novas provas.
- Novos formatos.
- Novas primeiras telas.
- Novos textos primarios e headlines.

O objetivo nao e "testar um vencedor". O objetivo e aumentar a superficie de chance para o algoritmo encontrar bolsos de demanda com CPA abaixo do cap.

Regra importante:

Aumentar budget nao resolve um cap que nao consegue encontrar leiloes bons. Primeiro resolva bid, criativo, CVR, tracking e oferta.

---

## 11. Framework criativo: Big Idea -> Angle -> Hook -> Ad

O arquivo de curso usa a sequencia:

```text
Big Idea -> Angle -> Hook -> Ad
```

Isso evita que volume criativo vire apenas um monte de pecas parecidas.

### Big Idea

A grande tese da oferta.

Exemplo:

```text
Nao e que voce precisa dormir mais.
E que seu sono profundo esta sendo interrompido por X.
```

### Angle

A forma de tornar a Big Idea relevante para uma pessoa ou situacao.

Exemplos:

- Para pais que acordam quebrados.
- Para executivos que nao conseguem desligar.
- Para mulheres 40+ em fase hormonal.
- Para atletas amadores que nao recuperam.

### Hook

O primeiro gatilho de atencao.

Exemplos:

- "Voce nao esta cansado. Voce esta sub-recuperado."
- "3 sinais de que seu sono nao esta fazendo o trabalho dele."
- "Acordar as 3h da manha nao e normal."

### Ad

A execucao final:

- Imagem.
- Video.
- UGC.
- Demonstracao.
- Comparativo.
- Meme nativo.
- Antes/depois permitido pelas politicas.
- Texto e headline.

### Teste de clareza

Antes de subir um criativo, imagine uma pessoa comum, cansada, no celular, sem paciencia e sem contexto.

Pergunte:

1. O polegar para no primeiro segundo?
2. Da para entender o produto em ate 3 segundos?
3. A pessoa sente algo antes de pensar?
4. O problema dela conecta com o produto sem exigir raciocinio demais?
5. A imagem/video faz o argumento sozinho?
6. O anuncio parece conteudo do feed ou parece peca publicitaria polida demais?

Se a resposta exige explicacao longa, o criativo provavelmente esta fraco.

---

## 12. Volume criativo com IA

O diferencial operacional do Andrei/Tegra nao e apenas "usar IA". E usar IA para transformar criacao em sistema.

Pipeline ideal:

```text
Pesquisa de mercado
  -> mapa de dores/personas
  -> matriz de angles
  -> hooks
  -> scripts ou layouts
  -> imagens/videos
  -> primary texts/headlines
  -> landing/presell por angle
  -> upload e naming
  -> analise de spend e CPA
  -> novas variacoes
```

### Camadas do pipeline de IA

Research:

- Produto, reviews, concorrentes, SERP, Meta Ad Library, dores, promessas e objeções.
- Output: mapa de personas, problemas, linguagem do cliente e provas.

Angle generator:

- Combina persona, problema, contexto, mecanismo, promessa e prova.
- Output: 30-100 angles por Big Idea.

Hook generator:

- Cria primeiras telas e linhas de abertura por angle.
- Output: 5-20 hooks por angle.

Creative pack:

- Transforma hooks em assets: imagem, UGC, demo, comparativo, video curto.
- Output: pacotes diarios com dezenas ou centenas de ads.

Presell / landing:

- Conecta anuncio e pagina, mantendo promessa e mecanismo consistentes.
- Output: paginas por angle, nao apenas uma landing generica.

Upload / naming:

- Organiza criativos, campanha, ad set, angle, hook e data.
- Output: conta legivel e analisavel depois.

Feedback loop:

- Le spend, CPA, CTR, CPC, CVR, AOV e comentarios.
- Output: novas variacoes baseadas em sinal, nao em opiniao.

### Matriz de producao

- Big Ideas: 3-5. Exemplos: mecanismo, inimigo, descoberta, nova categoria, mudanca de crenca.
- Personas: 5-10. Grupos com contexto real, nao apenas demografia.
- Angles: 30-100. Dor + situacao + promessa + prova ou mecanismo.
- Hooks: 5-20 por angle.
- Execucoes: 3-10 por hook. UGC, demonstracao, comparativo, meme nativo, imagem estatica, video curto.

Uma unica Big Idea pode virar centenas de ads.

---

## 13. Diagnostico de problemas

### Problema: 50 criativos e zero spend

Possiveis causas:

- Bid baixo demais para o mercado.
- Conta sem sinal esperado de conversao.
- Landing page derrubou CVR.
- Evento de conversao nao chega ou chega errado.
- Criativo e landing nao parecem conectados.
- Publicos/campanhas competindo entre si.
- Target CPA impossivel para a vertical.

Ordem de diagnostico:

1. Validar pixel/CAPI/eventos.
2. Ver se a landing carrega e converte.
3. Checar se ha estoque, oferta e preco ok.
4. Subir bid em 20-30% em um teste controlado.
5. Adicionar criativos com angles realmente diferentes.
6. Isolar conflito de campanhas.

### Problema: Bid Cap gasta, mas CPA vem acima

Possiveis causas:

- Confusao entre bid e CPA.
- Janela de atribuicao mistura sinais.
- Conversion lag.
- Poucas conversoes para leitura.
- AOV baixo ou CVR ruim.
- Bid alto demais para a qualidade do funil.

### Problema: campanha broad cai quando campanha de interesse roda

Tese atribuida a Andrei:

Campanhas de interesse podem pegar os compradores mais obvios e deixar o broad com audiencia pior. Como Bid Caps dependem da estimativa de eCPA, o broad reduz entrega quando o pool remanescente parece caro demais.

Acao:

- Preferir broad + Bid Caps como core.
- Usar interesse apenas com razao clara de produto/mercado.
- Evitar duplicar funis que brigam pelo mesmo comprador.

---

## 14. Regras de decisao

### Matar criativos

Em Bid Caps, criativo que nao gasta pode significar:

- Meta nao encontrou leiloes bons para ele.
- O criativo tem baixo eCTR/eCVR esperado.
- O bid nao permite competir.

Nao matar tudo cedo demais. Priorizar:

- Cortar criativos com spend relevante e CPA ruim.
- Manter criativos sem spend por mais tempo se o volume total da conta ainda esta aprendendo.
- Subir novas variacoes do mesmo angle se algum sinal apareceu.

### Mexer em bid

Evitar micro-ajustes constantes.

Faixas praticas:

- +20-30% quando nao ha entrega.
- -10-20% quando CPA esta bom e ha volume suficiente.
- Manter quando spend e CPA estao saudaveis.

### Mexer em budget

No playbook do Andrei, budget nao e a principal alavanca. Se o budget esta alto mas o Bid Cap restringe leiloes, aumentar budget nao resolve.

Primeiro resolver:

- Bid.
- Criativo.
- CVR.
- Tracking.
- Oferta.

---

## 15. Curso completo em 8 modulos

### Modulo 1 - Fundamentos do leilao

Objetivo: entender por que Bid Cap muda a relacao entre CPA e spend.

Aulas:

1. Como a Meta decide entrega.
2. Bid vs custo reportado.
3. Highest Volume, Cost Cap, Bid Cap e ROAS goal.
4. Por que "nao gastar" pode ser bom.

Exercicio: pegar uma conta real ou ficticia e calcular CPA break-even, CPA alvo e faixa de bid inicial.

Entregavel: uma pagina com a tese "quando gasto deve variar e quando CPA deve ser protegido".

### Modulo 2 - Unit Economics

Objetivo: parar de culpar o Ads Manager quando a oferta nao fecha a conta.

Aulas:

1. AOV, margem, LTV e payout.
2. Reembolso e chargeback.
3. CPA break-even e CPA alvo.
4. Bids irreais e delivery.
5. Vertical barata vs vertical cara.

Exercicio: montar a planilha de viabilidade e simular cenarios conservador, base e agressivo.

Entregavel: regra clara de quanto a conta pode pagar por compra/lead.

### Modulo 3 - Estrutura de conta

Objetivo: configurar uma estrutura simples para Bid Caps sem fragmentar sinal.

Aulas:

1. CBO vs ABO no contexto de caps.
2. Broad como default.
3. Quando usar retargeting.
4. Como evitar canibalizacao.
5. Naming e organizacao.

Exercicio: desenhar a estrutura de uma conta para e-commerce, lead gen ou afiliado.

Entregavel: mapa da conta com campanha, ad set, evento, janela, bid, budget e quantidade inicial de criativos.

### Modulo 4 - Launch de Bid Caps

Objetivo: sair do zero com bids inflados, volume criativo e criterio de leitura.

Aulas:

1. Bid inicial 1,5-2x CPA alvo.
2. Quanto budget colocar.
3. Quantos criativos subir.
4. O que observar nas primeiras 48-72h.
5. Como reduzir ou soltar bid.

Exercicio: criar um plano de lancamento de 7 dias.

Entregavel: checklist de launch e tabela de leitura dos primeiros dados.

### Modulo 5 - Creative Volume

Objetivo: construir volume sem produzir lixo.

Aulas:

1. Big Idea, Angle, Hook, Ad.
2. Teste de clareza.
3. Ugly ads, UGC e autenticidade.
4. Como reaproveitar hooks vencedores.
5. Como evitar variacoes cosmeticas sem valor.

Exercicio: gerar 50 angles, 100 hooks e 20 primeiras telas para uma oferta.

Entregavel: matriz criativa pronta para produzir um pack diario.

### Modulo 6 - IA aplicada

Objetivo: automatizar pesquisa, criacao e execucao.

Aulas:

1. Research agent.
2. Angle generator.
3. Creative pack generator.
4. Landing/presell generator.
5. Feed/product copy.
6. Upload e naming.
7. Analise de resultados.

Exercicio: montar um prompt/pipeline para criar um pack diario de criativos e uma presell por angle.

Entregavel: SOP de producao: input, processamento, revisao, upload e leitura.

### Modulo 7 - Diagnostico e escala

Objetivo: saber o que fazer quando algo quebra.

Aulas:

1. Zero spend.
2. 50 criativos e nada de entrega.
3. Spend baixo com CPA bom.
4. Spend alto com CPA ruim.
5. Cap vs budget.
6. Tracking.
7. Conflitos de campanha.
8. Quando considerar Cost Cap.

Exercicio: resolver 10 cenarios de diagnostico e escrever a proxima acao em uma linha.

Entregavel: arvore de decisao operacional.

### Modulo 8 - Playbook operacional

Objetivo: transformar a filosofia em rotina de media buying.

Aulas:

1. Daily check.
2. Weekly creative review.
3. Bid review.
4. LP/CVR review.
5. AOV review.
6. Relatorio de decisao.
7. Backlog de testes.

Exercicio: criar o dashboard minimo e preencher tres dias simulados de tomada de decisao.

Entregavel: rotina semanal completa para operar Bid Caps sem ansiedade.

---

## 16. Templates praticos

### Template de decisao diaria

```text
Data:
Campanha:
Bid atual:
Budget:
Spend ontem:
CPA ontem:
CPA 3d:
CPA 7d:
Compras/leads:
CTR:
CPC:
CVR:
AOV:

Leitura:
[ ] Bid baixo
[ ] Falta criativo
[ ] LP/CVR ruim
[ ] Tracking/evento
[ ] Oferta/estoque
[ ] Volatilidade normal

Acao:
[ ] Manter
[ ] Subir bid
[ ] Reduzir bid
[ ] Adicionar criativos
[ ] Pausar perdedores
[ ] Revisar landing
[ ] Revisar tracking
```

### Template de matriz criativa

```text
Produto:
Big Idea:
Mecanismo:
Inimigo:
Promessa:
Prova:

Persona:
Dor:
Situacao:
Objeção:
Desejo:

Angle:
Hook:
Formato:
Primeira tela:
CTA:
Landing/presell:
```

### Template de post-mortem

```text
O que esperavamos:
O que aconteceu:
O que o spend indicou:
O que o CPA indicou:
O que o funil indicou:
Hipotese mais provavel:
Proximo teste:
```

---

## 17. Topicos para aprofundar depois

1. Prints ou transcricoes dos videos recentes de Andrei sobre Cost Caps vs Bid Caps.
2. Exemplos reais de estrutura com 10-20 ads/ad set vs 40-50 ads/ad set.
3. Processo exato de naming e upload em massa.
4. Como calcular bid por vertical usando eCTR, eCVR e CPM.
5. Como a Tegra estrutura agentes de IA para research, feed, landing e criativos.
6. Como adaptar o modelo para infoproduto, lead gen, afiliado e e-commerce.
7. Quando trocar Bid Cap por Cost Cap sem abandonar a filosofia de controle.
8. Como documentar casos reais sem confundir atribuicao, conversion lag e CPA reportado.

---

## 18. Fontes e links

- Perfil publico do X: https://x.com/andreilunev
- Espelho publico do X: https://mobile.twstalker.com/andreilunev
- Espelho publico alternativo: https://instalker.org/andreilunev
- LinkedIn Andrei Lunev: https://www.linkedin.com/in/andrei-lunev
- LinkedIn Tegra: https://www.linkedin.com/company/hellotegra
- LinkedIn post sobre AI creatives: https://www.linkedin.com/posts/andreilunev_revealed-how-we-produce-thousands-of-activity-7336683169452056578-SkvX
- Podcast Andrew Faris com Andrei Lunev e Ruslan Galba: https://podcasts.apple.com/us/podcast/advanced-meta-google-ads-media-buying-principles-from/id1646694096?i=1000704436427
- Artigo de Ruslan Galba no Medium: https://medium.com/hellotegra/if-youre-not-thinking-like-a-quant-you-re-already-behind-in-paid-media-b0dde6c79cb3
- Newsletter Workspace6 sobre estrutura de Bid Caps: https://news.workspace6.io/p/issue-076-5-ad-types-to-make-right-now
- Meta Bid Strategy Guide: https://www.facebook.com/business/m/one-sheeters/facebook-bid-strategy-guide
- The Org - Andrei Lunev/Tegra: https://theorg.com/org/tegra/org-chart/andrei-lunev

