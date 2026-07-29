"use client";

import { useState, useEffect } from "react";

const PASSWORD_CORRECT = "GyNus26";

interface Formato {
  id: string;
  nome: string;
  familia: string;
  familiaLabel: string;
  gatilho: string;
  dificuldade: string;
  resumo: string;
  porque: string;
  quando: string;
  como: string[];
  copy: string;
  arquivos?: string[];
  roteiros?: string[];
  vk?: string;
}

const FORMATOS: Formato[] = [
  {
    id: "antes-depois",
    nome: "Antes e depois",
    familia: "comparacao",
    familiaLabel: "Comparação",
    gatilho: "Prova de resultado",
    dificuldade: "Fácil",
    resumo: "Duas fotos lado a lado (ou empilhadas): estado inicial e resultado final.",
    porque: "Entrega prova visual imediata do resultado prometido, sem precisar explicar — o olho processa imagem mais rápido que texto.",
    quando: "Ofertas com resultado físico ou mensurável: estética, saúde, emagrecimento, organização, reforma, produtividade.",
    como: [
      "Registre (ou peça) uma foto real do \"antes\"",
      "Repita a mesma pose/enquadramento no \"depois\"",
      "Monte lado a lado ou empilhado, com legenda curta",
      "Use uma moldura neutra (Canva) pra não distrair do conteúdo"
    ],
    copy: "[Tempo] atrás vs. hoje — [resultado em uma linha] + CTA",
    arquivos: ["antes-e-depois-1.webp", "antes-e-depois-2.webp", "antes-e-depois-3.mp4"],
    vk: "Storytelling de transformação · 33,2% hold rate"
  },
  {
    id: "transformacao",
    nome: "Transformação",
    familia: "comparacao",
    familiaLabel: "Comparação",
    gatilho: "Aspiração",
    dificuldade: "Fácil",
    resumo: "Como antes/depois, mas com foco na jornada — geralmente 3 estágios em vez de 2.",
    porque: "Mostrar progressão gradual soa mais crível do que um salto único e reforça que o resultado é processo, não sorte.",
    quando: "Produtos com resultado incremental ao longo do tempo: suplementos, cursos, mudança de hábito.",
    como: [
      "Registre 3 momentos (início, meio, fim)",
      "Rotule cada estágio com tempo (ex: mês 1 / mês 2 / mês 3)",
      "Use um texto de contraste no topo: \"não era X, era Y\""
    ],
    copy: "Achávamos que era [causa errada] — na real era [causa real] + prova",
    arquivos: ["transformacao-1.webp"],
    vk: "Storytelling de transformação · 33,2% hold rate"
  },
  {
    id: "evolucao",
    nome: "Evolução",
    familia: "comparacao",
    familiaLabel: "Comparação",
    gatilho: "Progresso",
    dificuldade: "Média",
    resumo: "Sequência de 3 a 5 estágios mostrando avanço contínuo, não só dois pontos.",
    porque: "Cria narrativa de jornada e aumenta a identificação de quem está no meio do caminho, não só no início ou fim.",
    quando: "Produtos de transformação de longo prazo, onde o processo em si é parte do argumento de venda.",
    como: [
      "Junte 3 a 5 fotos cronológicas",
      "Monte uma timeline visual simples",
      "Adicione datas ou marcos (semana 1, semana 4, semana 12)"
    ],
    copy: "Semana 1 → Semana 4 → Semana 12 + legenda de marco em cada etapa",
    arquivos: ["evolucao-1.webp"],
    vk: "Storytelling de transformação · 33,2% hold rate"
  },
  {
    id: "com-sem",
    nome: "Com vs. sem",
    familia: "comparacao",
    familiaLabel: "Comparação",
    gatilho: "Contraste direto",
    dificuldade: "Fácil",
    resumo: "Duas versões lado a lado da mesma cena: com o produto/método e sem.",
    porque: "Contraste simultâneo é mais persuasivo que sequência temporal — o cérebro compara as duas metades instantaneamente.",
    quando: "Produto que resolve um problema visível: dor, sintoma, estética, bagunça.",
    como: [
      "Fotografe a mesma cena duas vezes (ou simule)",
      "Divida a imagem ao meio",
      "Rotule cada lado: \"sem [produto]\" / \"com [produto]\""
    ],
    copy: "Com [produto] / Sem [produto] + benefício central em uma linha",
    arquivos: ["com-vs-sem-1.webp", "com-vs-sem-2.webp", "com-vs-sem-3.webp", "com-vs-sem-4.webp"],
    vk: "Demonstração visual · 25,7% hold rate"
  },
  {
    id: "jeito-velho-novo",
    nome: "Jeito velho vs. jeito novo",
    familia: "comparacao",
    familiaLabel: "Comparação",
    gatilho: "Novidade / superioridade",
    dificuldade: "Fácil",
    resumo: "Compara o método antigo e ineficiente com o novo método (o seu).",
    porque: "Gera um \"aha\" e reposiciona seu produto contra a concorrência ou contra \"o jeito que todo mundo faz\".",
    quando: "Quando seu produto é uma alternativa ou atalho a um processo tradicional já conhecido do público.",
    como: [
      "Defina claramente o \"jeito velho\" que o público reconhece",
      "Coloque em duas colunas ou com uma seta de transição",
      "Use ícones simples, texto curto em cada lado"
    ],
    copy: "Jeito velho: [dor/ineficiência]. Jeito novo: [sua solução].",
    arquivos: ["jeito-velho-vs-jeito-novo-1.webp"],
    vk: "Erro comum / correção · 27,5% hold rate"
  },
  {
    id: "tela-dividida",
    nome: "Tela dividida",
    familia: "comparacao",
    familiaLabel: "Comparação",
    gatilho: "Contraste",
    dificuldade: "Média",
    resumo: "Split-screen: dois cenários, produtos ou perspectivas na mesma imagem ou vídeo.",
    porque: "Força a comparação simultânea; em vídeo funciona bem com dois clipes lado a lado tocando ao mesmo tempo.",
    quando: "Comparar dois públicos, dois resultados, ou um \"isso vs. aquilo\" mais amplo que um simples com/sem.",
    como: [
      "Escolha as duas metades (produto A/B, pessoa A/B, cenário A/B)",
      "Monte com linha divisória central no editor (Canva, CapCut)",
      "Um título único no topo que amarra as duas metades"
    ],
    copy: "Título único no topo + legenda curta em cada metade",
    arquivos: ["tela-dividida-1.mp4", "tela-dividida-2.mp4"],
    roteiros: ["tela-dividida-1.txt", "tela-dividida-2.txt"],
    vk: "Demonstração visual · 25,7% hold rate"
  },
  {
    id: "depoimento-direct",
    nome: "Depoimento em direct",
    familia: "prova-social",
    familiaLabel: "Prova social / DM",
    gatilho: "Prova social",
    dificuldade: "Fácil",
    resumo: "Print de uma conversa de Instagram Direct com depoimento espontâneo de cliente.",
    porque: "Parece não editado — um elogio \"roubado\" de uma conversa privada convence mais que um anúncio polido.",
    quando: "Sempre que houver mensagens reais de clientes satisfeitos disponíveis (com permissão de uso).",
    como: [
      "Peça autorização ao cliente",
      "Oculte sobrenome/foto se for o caso",
      "Print limpo, com zoom no trecho-chave da mensagem"
    ],
    copy: "Deixe o print falar — legenda mínima: \"isso chegou hoje no direct\"",
    arquivos: ["depoimento-em-direct-1.webp", "depoimento-em-direct-2.webp"],
    vk: "Prova social · 23,5% hold rate"
  },
  {
    id: "direct-instagram",
    nome: "Direct do Instagram",
    familia: "prova-social",
    familiaLabel: "Prova social / DM",
    gatilho: "Autenticidade",
    dificuldade: "Fácil",
    resumo: "Qualquer print de DM usado como criativo — pergunta, elogio ou objeção respondida.",
    porque: "É o formato \"nativo\" da plataforma: não parece anúncio, parece conteúdo real do feed.",
    quando: "Pra mostrar bastidor, resposta a uma objeção comum, ou engajamento real do público.",
    como: [
      "Use um print de tela real ou monte um mockup fiel ao layout do app",
      "Mantenha a fonte e o visual originais do Instagram"
    ],
    copy: "Legenda curta contextualizando o print, sem inventar a conversa",
    arquivos: ["direct-do-instagram-1.webp"],
    vk: "Prova social · 23,5% hold rate"
  },
  {
    id: "whatsapp",
    nome: "Conversa de WhatsApp",
    familia: "prova-social",
    familiaLabel: "Prova social / DM",
    gatilho: "Autenticidade / prova social",
    dificuldade: "Fácil",
    resumo: "Print (ou mockup) de conversa de WhatsApp mostrando bastidor de venda, dúvida ou resultado.",
    porque: "WhatsApp é o canal mais íntimo dos apps de mensagem — o print sugere prova não fabricada.",
    quando: "Venda consultiva, depoimento real, ou pra mostrar um insight/objeção genuína.",
    como: [
      "Print de conversa real (com permissão) ou mockup fiel ao layout do app",
      "Estruture 3 a 6 balões contando uma mini-história com virada no final"
    ],
    copy: "3-6 balões de mensagem: contexto → objeção → resposta → resultado",
    arquivos: ["conversa-de-whatsapp-1.webp"],
    vk: "Prova social · 23,5% hold rate"
  },
  {
    id: "caixa-perguntas",
    nome: "Caixa de perguntas",
    familia: "prova-social",
    familiaLabel: "Prova social / DM",
    gatilho: "Curiosidade / engajamento",
    dificuldade: "Fácil",
    resumo: "Print do sticker de pergunta dos Stories, mostrando uma dúvida real do público e a resposta.",
    porque: "Mostra que existe demanda genuína e resolve uma objeção comum em formato de FAQ visual.",
    quando: "Pra quebrar objeções recorrentes ou mostrar curiosidade real do público sobre o produto.",
    como: [
      "Capture o sticker real do Stories ou recrie o layout",
      "Escreva a resposta objetiva logo abaixo"
    ],
    copy: "[Pergunta do seguidor] + resposta direta e prova",
    arquivos: ["caixa-de-perguntas-1.webp"],
    vk: "Resposta a dúvida (Q&A) · 23,6% hold rate"
  },
  {
    id: "notas-iphone",
    nome: "Notas do iPhone",
    familia: "texto-cru",
    familiaLabel: "Texto cru",
    gatilho: "Intimidade / autenticidade",
    dificuldade: "Fácil",
    resumo: "Texto formatado como print do app Notas — pensamento cru, carta ou desabafo.",
    porque: "Simula um pensamento não editado, cria intimidade e quebra o padrão de anúncio polido.",
    quando: "Storytelling pessoal, virada de chave, \"o que eu queria ter sabido antes\".",
    como: [
      "Use um template/mockup do app Notas, fonte do sistema",
      "Escreva direto, sem jargão de marketing"
    ],
    copy: "[Data] Só queria deixar registrado que... + narrativa curta + insight",
    arquivos: ["notas-do-iphone-1.webp"],
    vk: "Storytelling de dor · 28,3% hold rate"
  },
  {
    id: "tela-preta-texto",
    nome: "Tela preta com texto",
    familia: "texto-cru",
    familiaLabel: "Texto cru",
    gatilho: "Simplicidade / foco",
    dificuldade: "Fácil",
    resumo: "Fundo preto liso com frase de impacto em branco, sem imagem nenhuma.",
    porque: "Remove distração visual e força o olho no texto — ótimo pra uma frase forte ou estatística chocante.",
    quando: "Hook de abertura de vídeo, ou uma citação/dado que já vende sozinho.",
    como: [
      "Fundo #000 puro",
      "Tipografia grande e legível",
      "Uma frase por tela, no máximo"
    ],
    copy: "Uma frase de até ~12 palavras que já é o gancho inteiro",
    arquivos: ["tela-preta-com-texto-1.webp"],
    vk: "Desafio / choque visual · 25,7% hold rate"
  },
  {
    id: "tela-verde",
    nome: "Tela verde",
    familia: "texto-cru",
    familiaLabel: "Texto cru",
    gatilho: "Familiaridade de formato",
    dificuldade: "Fácil",
    resumo: "Fundo verde estilo tela de gravação amadora, com texto sobreposto.",
    porque: "Remete a conteúdo de bastidor/reação espontânea — o formato viral típico de vídeos curtos.",
    quando: "Reação, opinião forte, \"storytime\".",
    como: [
      "Fundo verde ou cor sólida vibrante",
      "Texto curto centralizado"
    ],
    copy: "Frase de reação/opinião + contexto em uma linha",
    arquivos: ["tela-verde-1.mp4"],
    roteiros: ["tela-verde-1.txt"]
  },
  {
    id: "texto-pele",
    nome: "Texto na pele",
    familia: "texto-cru",
    familiaLabel: "Texto cru",
    gatilho: "Choque visual",
    dificuldade: "Média",
    resumo: "Frase escrita sobre uma foto de pele/corpo, geralmente ligada a dor física ou emocional.",
    porque: "É visualmente incomum, prende o scroll e comunica a dor de forma visceral, não abstrata.",
    quando: "Nichos de saúde, dor crônica, autoestima, emocional.",
    como: [
      "Foto de pele/corpo (própria ou banco de imagens com direito de uso)",
      "Sobreponha o texto simulando escrita à mão (fonte manuscrita ou efeito de textura)"
    ],
    copy: "A própria frase é o anúncio: \"[a dor que ninguém fala em voz alta]\"",
    arquivos: ["texto-na-pele-1.webp", "texto-na-pele-2.webp"],
    vk: "Desafio / choque visual · 25,7% hold rate"
  },
  {
    id: "texto-riscado",
    nome: "Texto riscado",
    familia: "texto-cru",
    familiaLabel: "Texto cru",
    gatilho: "Correção / revelação",
    dificuldade: "Fácil",
    resumo: "Frase com uma palavra riscada e substituída por outra logo ao lado.",
    porque: "Simula uma correção em tempo real, cria curiosidade sobre o \"erro\" e a \"verdade\" revelada.",
    quando: "Pra desmontar uma crença comum do nicho e substituir pelo seu ângulo.",
    como: [
      "Escreva a crença errada",
      "Aplique efeito de risco (strikethrough) na palavra errada",
      "Escreva a palavra/ideia certa ao lado ou abaixo"
    ],
    copy: "[Crença comum] riscado → [verdade / seu ângulo]",
    arquivos: ["texto-riscado-1.webp"],
    vk: "Erro comum / correção · 27,5% hold rate"
  },
  {
    id: "urgencia",
    nome: "Urgência",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Escassez / urgência",
    dificuldade: "Fácil",
    resumo: "Banner estilo aviso/alerta com prazo ou quantidade limitada.",
    porque: "Escassez e prazo ativam o medo de perder (FOMO) e aceleram a decisão de compra.",
    quando: "Lançamentos, últimas vagas/unidades, promoções com prazo real — nunca fake.",
    como: [
      "Use cores de alerta (vermelho/amarelo)",
      "Contador ou prazo explícito",
      "Fonte grande, estilo \"aviso\""
    ],
    copy: "[Aviso]: só até [prazo/quantidade] + benefício",
    arquivos: ["urgencia-1.webp"],
    vk: "Ângulo de copy: Urgência e escassez · ROAS 3.38x"
  },
  {
    id: "nao-compre",
    nome: "Não compre",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Curiosidade / reversão",
    dificuldade: "Fácil",
    resumo: "Anúncio que abre dizendo pra NÃO comprar o produto até que se cumpra uma condição.",
    porque: "Quebra a expectativa de que todo anúncio manda comprar, gera curiosidade e reduz resistência de venda.",
    quando: "Quando o produto tem um pré-requisito real, ou quando quer soar menos \"vendedor\".",
    como: [
      "Abra com \"Não compre [produto] se...\"",
      "Explique a condição/motivo em seguida"
    ],
    copy: "Não compre [X] até você [condição]. Aqui está o porquê:",
    arquivos: ["nao-compre-1.webp"],
    vk: "Quebra de padrão · 25,5% hold rate"
  },
  {
    id: "desculpas",
    nome: "Pedimos desculpas",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Curiosidade / humanização",
    dificuldade: "Média",
    resumo: "Formato de carta de desculpas ou pedido de desculpas da marca por algo (preço, demora, erro).",
    porque: "Humaniza a marca, gera curiosidade sobre o motivo e foge do tom promocional padrão.",
    quando: "Pra justificar um problema real (atraso, estoque, aumento de preço) transformando em conexão.",
    como: [
      "Tom de carta pessoal",
      "Assine com alguém (fundador/responsável)",
      "Motivo claro + solução oferecida"
    ],
    copy: "Pedimos desculpas por [situação]. Aqui está o que fizemos a respeito:",
    arquivos: ["pedimos-desculpas-1.webp"]
  },
  {
    id: "noticia",
    nome: "Notícia",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Autoridade / credibilidade",
    dificuldade: "Média",
    resumo: "Anúncio formatado como manchete ou print de site de notícia.",
    porque: "Empresta a credibilidade percebida do jornalismo — \"se saiu na notícia, deve ser verdade\".",
    quando: "Quando há um ângulo genuíno de novidade, estudo ou descoberta por trás da oferta.",
    como: [
      "Use template de manchete (fonte serifada, barra de \"breaking news\")",
      "Cite fonte real, ou deixe claro que é uma dramatização"
    ],
    copy: "Manchete de impacto + linha fina de contexto, como matéria real",
    arquivos: ["noticia-1.webp", "noticia-2.webp", "noticia-3.webp"],
    vk: "Ângulo de copy: Autoridade e validação · ROAS 3.55x"
  },
  {
    id: "efeito-colateral",
    nome: "Efeito colateral",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Curiosidade negativa",
    dificuldade: "Média",
    resumo: "Destaca um \"efeito colateral\" inesperado (positivo) de usar o produto.",
    porque: "A expressão tem conotação de alerta médico, gera curiosidade — mas o efeito revelado é bom, o que surpreende.",
    quando: "Produtos de saúde, bem-estar ou estética com um benefício colateral real.",
    como: [
      "Hook tipo aviso médico: \"Efeito colateral de [produto]:\"",
      "Revele o benefício inesperado logo em seguida"
    ],
    copy: "Efeito colateral de [produto]: [benefício inesperado]",
    arquivos: ["efeito-colateral-1.webp"]
  },
  {
    id: "sinais-de",
    nome: "Sinais de…",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Autodiagnóstico",
    dificuldade: "Fácil",
    resumo: "Lista de \"sinais de que você [tem o problema]\" em formato checklist.",
    porque: "Convida o público a se autodiagnosticar, gerando identificação pessoal direta com o problema.",
    quando: "Quando o público não sabe ainda que tem o problema que o produto resolve.",
    como: [
      "Liste 3 a 5 sinais/sintomas reais do público",
      "Formate como checklist ou tópicos numerados"
    ],
    copy: "Sinais de que você [tem o problema]: 1) ... 2) ... 3) ... Se marcou 2+, [CTA]",
    arquivos: ["sinais-de-1.webp"],
    vk: "Storytelling de dor · 28,3% hold rate"
  },
  {
    id: "problema-quiz",
    nome: "Problema e quiz",
    familia: "gatilho",
    familiaLabel: "Gatilho / hook",
    gatilho: "Interação / personalização",
    dificuldade: "Média",
    resumo: "Pergunta ou quiz que leva a pessoa a se identificar com um problema antes de revelar a solução.",
    porque: "A interação (mesmo passiva) aumenta engajamento e faz a pessoa \"descobrir sozinha\" que precisa do produto.",
    quando: "Ofertas com múltiplos perfis de cliente ou causas variadas para o mesmo problema.",
    como: [
      "Monte uma pergunta de múltipla escolha estilo enquete/sticker",
      "Leve o resultado à oferta, unificando as respostas"
    ],
    copy: "Qual desses é o seu maior problema com [tema]? A) ... B) ... C) ... + resposta unificadora",
    arquivos: ["problema-e-quiz-1.webp"],
    vk: "Pergunta direta · 24,7% hold rate"
  },
  {
    id: "amador-paint",
    nome: "Amador no Paint",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Autenticidade / anti-marketing",
    dificuldade: "Fácil",
    resumo: "Desenho ou diagrama feito de propósito \"malfeito\", como se tivesse sido rabiscado no Paint.",
    porque: "Quebra o padrão de anúncio profissional, parece conteúdo não-comercial e prende atenção pelo contraste.",
    quando: "Pra explicar um conceito ou comparação de forma despretensiosa e compartilhável.",
    como: [
      "Desenhe literalmente no Paint ou ferramenta simples",
      "Use formas básicas e a fonte padrão do sistema",
      "Adicione setas apontando pros elementos do desenho"
    ],
    copy: "Título tosco + setas indicando os elementos do desenho",
    arquivos: ["amador-no-paint-1.webp"],
    vk: "Quebra de padrão · 25,5% hold rate"
  },
  {
    id: "ilustracao",
    nome: "Ilustração",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Clareza / retenção",
    dificuldade: "Média",
    resumo: "Ilustração customizada (não-foto) representando o conceito, produto ou processo.",
    porque: "Simplifica ideias abstratas e para o scroll por ser visualmente diferente das fotos reais que dominam o feed.",
    quando: "Pra explicar um mecanismo/processo, ou quando não há boa imagem real disponível.",
    como: [
      "Use banco de ilustrações (Canva, Freepik) ou peça a um designer",
      "Mantenha o estilo consistente com a identidade da marca"
    ],
    copy: "Legenda curta explicando o que a ilustração representa + benefício",
    arquivos: [
      "ilustracao-1.webp",
      "ilustracao-2.webp",
      "ilustracao-3.webp",
      "ilustracao-4.webp",
      "ilustracao-5.webp",
      "ilustracao-6.webp",
      "ilustracao-7.webp",
      "ilustracao-8.webp",
      "ilustracao-9.webp"
    ]
  },
  {
    id: "diagrama",
    nome: "Diagrama",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Autoridade / clareza",
    dificuldade: "Média",
    resumo: "Fluxograma, gráfico ou esquema explicando um processo, mecanismo de ação ou comparação estruturada.",
    porque: "Transmite \"método\"/sistema — aumenta a percepção de credibilidade e organização por trás da oferta.",
    quando: "Pra explicar \"como funciona\" de forma visual e memorável.",
    como: [
      "Monte no Canva/Figma com setas e caixas",
      "Limite a 3-5 etapas pra não poluir a leitura"
    ],
    copy: "Título do processo + rótulo curto em cada etapa do diagrama",
    arquivos: ["diagrama-1.webp"],
    vk: "Ângulo de copy: Autoridade e embasamento técnico · ROAS 2.53x"
  },
  {
    id: "mockup",
    nome: "Mockup",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Percepção de valor",
    dificuldade: "Fácil",
    resumo: "Produto (físico ou digital) apresentado dentro de um mockup: caixa, celular, e-book, notebook.",
    porque: "Aumenta a percepção de valor tangível, principalmente pra produtos digitais que não têm objeto físico.",
    quando: "Sempre que quiser reforçar a existência física/profissional do produto.",
    como: [
      "Use um gerador de mockup (Canva, Smartmockups)",
      "Suba a imagem do produto/tela em alta resolução"
    ],
    copy: "Nome do produto + benefício central logo abaixo do mockup",
    arquivos: ["mockup-1.webp", "mockup-2.webp", "mockup-3.webp"]
  },
  {
    id: "meme",
    nome: "Meme",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Humor / identificação",
    dificuldade: "Fácil",
    resumo: "Formato de meme popular e reconhecível, adaptado pro nicho ou produto.",
    porque: "Humor reduz a resistência à venda, aumenta compartilhamento e se beneficia do reconhecimento do formato.",
    quando: "Pra criar identificação leve com uma dor ou hábito do público, no topo de funil.",
    como: [
      "Escolha um template de meme que ainda esteja em alta",
      "Adapte o texto ao nicho sem perder a piada original"
    ],
    copy: "Legenda curta no padrão do meme original + gancho sutil pro produto",
    arquivos: ["meme-1.webp", "meme-2.webp"],
    vk: "Quebra de padrão · 25,5% hold rate"
  },
  {
    id: "tier-list",
    nome: "Tier list",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Comparação / autoridade",
    dificuldade: "Média",
    resumo: "Ranking visual (S, A, B, C...) comparando opções, métodos ou ferramentas do nicho.",
    porque: "Formato viral de gaming/internet; gera comparação clara e posiciona seu produto no topo com \"prova\" visual.",
    quando: "Pra comparar seu produto/método com as alternativas do mercado.",
    como: [
      "Use um template de tier list (linhas coloridas S/A/B/C/D)",
      "Coloque ícones ou nomes das opções, seu produto no S"
    ],
    copy: "Título \"Tier list de [categoria]\" + justificativa breve de por que está no topo",
    arquivos: ["tier-list-1.webp"]
  },
  {
    id: "estilo-stories",
    nome: "Estilo stories",
    familia: "visual",
    familiaLabel: "Formato visual",
    gatilho: "Familiaridade de formato / nativo",
    dificuldade: "Fácil",
    resumo: "Criativo formatado como Story do Instagram (barra de progresso, avatar, stickers nativos), mesmo sendo anúncio de feed.",
    porque: "Parece conteúdo orgânico/pessoal, não anúncio — reduz a \"cegueira a banners\".",
    quando: "Qualquer mensagem que você quer que pareça espontânea, não-comercial.",
    como: [
      "Use um template de Stories (barra de progresso no topo, fonte do Instagram)",
      "Adicione sticker de enquete/pergunta (opcional)",
      "Pode ser estático ou vídeo curto"
    ],
    copy: "Texto curto como legenda de Stories real + sticker interativo (opcional)",
    arquivos: ["estilo-stories-1.webp", "estilo-stories-2.webp", "estilo-stories-3.webp", "estilo-stories-4.mp4"]
  }
];

const STATS = [
  { num: "R$59M", label: "Gasto rastreado" },
  { num: "78,5k", label: "Anúncios analisados" },
  { num: "500", label: "Vencedores selecionados" }
];

const METRICAS = [
  {
    nome: "Hook Rate",
    sub: "Atenção inicial",
    valor: "24,7%",
    desc: "Dos que viram o anúncio, quantos assistiram os primeiros 3 segundos.",
    elite: "Elite: 37,1%+"
  },
  {
    nome: "Hold Rate",
    sub: "Retenção real",
    valor: "13,2%",
    desc: "Dos que passaram pelo gancho, quantos seguiram retidos no corpo (75%).",
    elite: "Elite: 24,2%+"
  },
  {
    nome: "Body Conv.",
    sub: "Conversão do corpo",
    valor: "—",
    desc: "Dos que viram o corpo do vídeo, quantos converteram.",
    elite: "Elite: 9,5%+"
  }
];

const GANCHOS = [
  { nome: "Storytelling de transformação", valor: 33.2, relacionados: "Antes e depois, Transformação, Evolução" },
  { nome: "Storytelling de dor", valor: 28.3, relacionados: "Notas do iPhone, Texto na pele, Sinais de…" },
  { nome: "Erro comum / correção", valor: 27.5, relacionados: "Texto riscado, Jeito velho vs. jeito novo" },
  { nome: "Desafio / choque visual", valor: 25.7, relacionados: "Texto na pele, Tela preta com texto" },
  { nome: "Demonstração visual", valor: 25.7, relacionados: "Com vs. sem, Mockup, Diagrama" },
  { nome: "Quebra de padrão", valor: 25.5, relacionados: "Amador no Paint, Não compre, Meme" },
  { nome: "Pergunta direta", valor: 24.7, relacionados: "Caixa de perguntas, Problema e quiz" },
  { nome: "Promessa direta", valor: 23.9, relacionados: "Urgência, Efeito colateral" },
  { nome: "Resposta a dúvida (Q&A)", valor: 23.6, relacionados: "Caixa de perguntas, Direct do Instagram" },
  { nome: "Prova social", valor: 23.5, relacionados: "Depoimento em direct, Conversa de WhatsApp" }
];

const HOLD_DRIVERS = [
  {
    titulo: "Estrutura Narrativa",
    tagLabel: "Formato",
    sub: "O modelo de roteiro do corpo do vídeo.",
    itens: [
      { nome: "Narrativo e educativo", lift: "+21%", desc: "Ensina algo útil enquanto apresenta a solução, gerando valor imediato." },
      { nome: "Cortes e eventos", lift: "+19%", desc: "Momentos de alta autoridade capturados em podcasts ou palestras." },
      { nome: "Demonstração e tutorial", lift: "+17%", desc: "Elimina objeções técnicas provando a entrega do produto na prática." },
      { nome: "Talking head", lift: "+14%", desc: "Expert falando direto pra câmera construindo confiança e autoridade." }
    ]
  },
  {
    titulo: "Recursos Visuais",
    tagLabel: "Cena",
    sub: "Objetos e elementos que retêm o olhar do usuário.",
    itens: [
      { nome: "Vestuário e acessórios", lift: "+115%", desc: "Cores contrastantes ou símbolos que reforçam o arquétipo do anunciante." },
      { nome: "Elementos gráficos/animação", lift: "+75%", desc: "Reforço visual dinâmico que ilustra conceitos e mantém o ritmo." },
      { nome: "Close-up de produto", lift: "+71%", desc: "Demonstração do produto final que será vendido." },
      { nome: "Elementos gráficos de texto", lift: "+69%", desc: "Destaques escritos que facilitam a compreensão rápida da mensagem." }
    ]
  },
  {
    titulo: "Execução Técnica",
    tagLabel: "Produção",
    sub: "Decisões de edição, áudio e iluminação que ditam o ritmo.",
    itens: [
      { nome: "Iluminação clara", lift: "+26%", desc: "Cenários aspiracionais que comunicam um estilo de vida ao público." },
      { nome: "Edição e transição rápida", lift: "+23%", desc: "Edição que mantém o ritmo e a urgência do vídeo." },
      { nome: "Áudio e sonorização de qualidade", lift: "+20%", desc: "Qualidade de som que separa anúncios amadores de marcas de elite." },
      { nome: "Design de alto contraste", lift: "+10%", desc: "Design que separa as cores claramente." }
    ]
  }
];

interface Angulo {
  rank: number;
  nome: string;
  roas: string;
  gasto: string;
  desc: string;
  exemplo: string;
}

const ANGULOS: Angulo[] = [
  {
    rank: 1,
    nome: "Lógica e mecanismo único",
    roas: "4.26x",
    gasto: "1,1%",
    desc: "Desarma o ceticismo apresentando um mecanismo próprio e exclusivo que torna o resultado uma consequência quase técnica do método.",
    exemplo: "Por que [mecanismo específico] é a real causa de [problema] — e por que resolver do jeito genérico nunca funcionou."
  },
  {
    rank: 2,
    nome: "Resultados e performance",
    roas: "3.61x",
    gasto: "5,8%",
    desc: "Foca na velocidade e eficiência do método, transformando o desejo de sucesso em ação imediata.",
    exemplo: "Em [prazo curto], saí de [estado inicial] pra [resultado concreto] — sem [sacrifício que o público teme]."
  },
  {
    rank: 3,
    nome: "Autoridade e validação",
    roas: "3.55x",
    gasto: "0,2%",
    desc: "Transforma insegurança técnica em domínio, prometendo a transição de quem segue regras pra quem dita os resultados.",
    exemplo: "Depois de [X anos/casos] aplicando isso, aprendi que [crença comum do nicho] simplesmente não sustenta na prática."
  },
  {
    rank: 4,
    nome: "Urgência e escassez",
    roas: "3.38x",
    gasto: "1,2%",
    desc: "Ativa a aversão à perda com prazos reais, transformando hesitação em medo imediato de perder uma vantagem exclusiva.",
    exemplo: "[Vantagem/condição] só fica de pé até [prazo real] — depois disso volta a ser [condição normal, pior]."
  },
  {
    rank: 5,
    nome: "Valor e benefício",
    roas: "3.30x",
    gasto: "0,2%",
    desc: "Empilha vantagens e bônus até tornar a recusa da oferta um erro lógico para o cliente.",
    exemplo: "Além de [entrega principal], você ainda leva [bônus 1] e [bônus 2] — só isso já vale mais que o investimento."
  },
  {
    rank: 6,
    nome: "Lógica e prova racional",
    roas: "2.81x",
    gasto: "6,4%",
    desc: "Usa dados concretos e sequências lógicas pra transformar a oferta numa conclusão matemática, não emocional.",
    exemplo: "Se [dado/estatística do nicho] é verdade, a única conclusão lógica é [ação que leva à oferta]."
  },
  {
    rank: 7,
    nome: "Quebra de objeção",
    roas: "2.74x",
    gasto: "1,7%",
    desc: "Ataca de frente a objeção mais comum do nicho antes que ela impeça a decisão de compra.",
    exemplo: "Eu sei que você já pensou \"[objeção mais comum]\" — e é exatamente por isso que [resposta/diferencial]."
  },
  {
    rank: 8,
    nome: "Oportunidade e incentivo",
    roas: "2.68x",
    gasto: "0,4%",
    desc: "Reduz a barreira de entrada com uma justificativa forte, virando a compra num \"sim\" óbvio de baixo risco.",
    exemplo: "Por [motivo justificável], hoje dá pra testar [oferta] praticamente sem risco — normalmente isso custaria [valor/condição maior]."
  },
  {
    rank: 9,
    nome: "Autoridade e embasamento técnico",
    roas: "2.53x",
    gasto: "0,1%",
    desc: "Racionaliza a decisão de compra com embasamento técnico, sustentando o desejo emocional do cliente com lógica.",
    exemplo: "Por trás de [resultado desejado] existe [princípio técnico] — e é isso, não sorte, que faz [método] funcionar."
  }
];

function montarPrompt(a: Angulo) {
  return `Você é um estrategista de vendas e copywriter sênior.
Crie um argumento de venda (copy angle) para [DESCREVA SEU PRODUTO/SERVIÇO AQUI] utilizando o ângulo estratégico "${a.nome}".

Insight do ângulo:
${a.desc}

Estrutura de referência (adapte ao seu produto, preenchendo os colchetes):
"${a.exemplo}"

Escreva um texto curto, direto, sem clichê de marketing, aplicando esse ângulo ao produto descrito acima.`;
}

export default function ModelagemDeCriativosPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [selectedFamilia, setSelectedFamilia] = useState("");
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; isVideo: boolean } | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [openDetails, setOpenDetails] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("criativos_unlocked");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === PASSWORD_CORRECT) {
      sessionStorage.setItem("criativos_unlocked", "true");
      setIsAuthenticated(true);
      setPasswordError(false);
    } else {
      setPasswordError(true);
    }
  };

  const handleCopyPrompt = (angulo: Angulo, idx: number) => {
    const text = montarPrompt(angulo);
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const toggleDetails = (id: string) => {
    setOpenDetails((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredFormatos = selectedFamilia
    ? FORMATOS.filter((f) => f.familia === selectedFamilia)
    : FORMATOS;

  if (isAuthenticated === null) {
    return <div className="min-h-screen bg-[#0a0a0a]" />;
  }

  if (!isAuthenticated) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a] px-4 font-sans text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(61,204,126,0.08)_0,transparent_70%)]" />
        
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#262626] bg-[#141414] p-8 shadow-2xl backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(61,204,126,0.3)] bg-[rgba(61,204,126,0.1)]">
            <svg
              className="h-7 w-7 text-[#3dcc7e]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>

          <div className="mt-6 text-center">
            <span className="inline-block rounded-full border border-[rgba(61,204,126,0.3)] bg-[rgba(61,204,126,0.1)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#3dcc7e]">
              Conteúdo Protegido
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
              Biblioteca de Criativos
            </h1>
            <p className="mt-2 text-sm text-[#a3a3a3]">
              Digite a senha de acesso para visualizar o material estratégico e benchmark de criativos.
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="mt-6">
            <div>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (passwordError) setPasswordError(false);
                }}
                placeholder="Digite a senha..."
                className={`w-full rounded-xl border bg-[#0a0a0a] px-4 py-3.5 text-sm text-white placeholder-[#6b6b6b] outline-none transition duration-200 ${
                  passwordError
                    ? "border-red-500/80 focus:border-red-500"
                    : "border-[#262626] focus:border-[#3dcc7e]"
                }`}
                autoFocus
              />
              {passwordError && (
                <p className="mt-2 text-xs font-medium text-red-400">
                  Senha incorreta. Tente novamente.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="mt-4 flex w-full items-center justify-center rounded-xl bg-[#3dcc7e] px-4 py-3.5 text-sm font-bold text-black transition duration-200 hover:bg-[#34b56f] active:scale-[0.99]"
            >
              Acessar Biblioteca
            </button>
          </form>

          <div className="mt-8 text-center text-xs text-[#6b6b6b]">
            luminus OS · Uso Interno
          </div>
        </div>
      </div>
    );
  }

  const maxGanchoVal = Math.max(...GANCHOS.map((g) => g.valor));

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#3dcc7e]/30 selection:text-[#3dcc7e]">
      <style>{`
        .chip-active {
          border-color: #3dcc7e !important;
          color: #3dcc7e !important;
          background: rgba(61, 204, 126, 0.1) !important;
        }
      `}</style>

      {/* Header Sticky */}
      <header className="sticky top-0 z-40 border-b border-[#1c1c1c] bg-[#0a0a0a]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-6 py-6 max-md:px-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Biblioteca de Formatos de Anúncios
              </h1>
              <p className="mt-1 text-sm text-[#a3a3a3]">
                29 formatos testados e recorrentes em anúncios escalados, organizados por família. Guia próprio para modelar criativos em qualquer nicho.
              </p>
            </div>
            <button
              onClick={() => {
                sessionStorage.removeItem("criativos_unlocked");
                setIsAuthenticated(false);
              }}
              className="self-start md:self-auto rounded-lg border border-[#262626] px-3 py-1.5 text-xs text-[#a3a3a3] hover:border-[#333] hover:text-white transition"
            >
              Sair / Bloquear
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedFamilia("")}
              className={`rounded-full border border-[#262626] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#333] ${
                selectedFamilia === "" ? "chip-active" : "text-[#a3a3a3]"
              }`}
            >
              Todas as famílias
            </button>
            <button
              onClick={() => setSelectedFamilia("comparacao")}
              className={`rounded-full border border-[#262626] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#333] ${
                selectedFamilia === "comparacao" ? "chip-active" : "text-[#a3a3a3]"
              }`}
            >
              Comparação
            </button>
            <button
              onClick={() => setSelectedFamilia("prova-social")}
              className={`rounded-full border border-[#262626] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#333] ${
                selectedFamilia === "prova-social" ? "chip-active" : "text-[#a3a3a3]"
              }`}
            >
              Prova social / DM
            </button>
            <button
              onClick={() => setSelectedFamilia("texto-cru")}
              className={`rounded-full border border-[#262626] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#333] ${
                selectedFamilia === "texto-cru" ? "chip-active" : "text-[#a3a3a3]"
              }`}
            >
              Texto cru
            </button>
            <button
              onClick={() => setSelectedFamilia("gatilho")}
              className={`rounded-full border border-[#262626] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#333] ${
                selectedFamilia === "gatilho" ? "chip-active" : "text-[#a3a3a3]"
              }`}
            >
              Gatilho / hook
            </button>
            <button
              onClick={() => setSelectedFamilia("visual")}
              className={`rounded-full border border-[#262626] px-3.5 py-1.5 text-xs font-medium transition hover:border-[#333] ${
                selectedFamilia === "visual" ? "chip-active" : "text-[#a3a3a3]"
              }`}
            >
              Formato visual
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8 max-md:px-4 space-y-12">
        {/* Tabela-resumo */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Tabela-resumo</h2>
            <p className="text-sm text-[#a3a3a3]">
              Consulta rápida. Clique nas famílias acima para filtrar a tabela e o grid abaixo.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#262626] bg-[#141414]">
            <table className="w-full text-left text-xs text-[#e5e5e5]">
              <thead className="border-b border-[#262626] bg-[#0a0a0a] text-[11px] uppercase tracking-wider text-[#6b6b6b]">
                <tr>
                  <th className="p-3 font-semibold">Formato</th>
                  <th className="p-3 font-semibold">Família</th>
                  <th className="p-3 font-semibold">Gatilho principal</th>
                  <th className="p-3 font-semibold">Dificuldade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1c1c1c]">
                {filteredFormatos.map((f) => (
                  <tr key={f.id} className="hover:bg-[#111] transition">
                    <td className="p-3 font-bold text-white">{f.nome}</td>
                    <td className="p-3">
                      <span className="inline-block rounded-full border border-[#3dcc7e]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#3dcc7e]">
                        {f.familiaLabel}
                      </span>
                    </td>
                    <td className="p-3 text-[#a3a3a3]">{f.gatilho}</td>
                    <td className="p-3 text-[#6b6b6b]">{f.dificuldade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Fichas detalhadas */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white">Fichas detalhadas</h2>
            <p className="text-sm text-[#a3a3a3]">
              O que é, por que funciona, quando usar, como produzir e uma estrutura de copy genérica pra cada formato.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFormatos.map((f) => {
              const isOpen = !!openDetails[f.id];
              return (
                <article
                  key={f.id}
                  className="rounded-xl border border-[#262626] bg-[#141414] p-4 transition hover:border-[#333] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-block rounded-full border border-[#3dcc7e]/30 px-2 py-0.5 text-[10.5px] font-semibold text-[#3dcc7e]">
                        {f.familiaLabel}
                      </span>
                      <span className="text-xs text-[#6b6b6b]">{f.dificuldade}</span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-2">{f.nome}</h3>

                    {/* Media Strip */}
                    {f.arquivos && f.arquivos.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                        {f.arquivos.map((arq, idx) => {
                          const isVid = /\.mp4$/i.test(arq);
                          const srcPath = `/modelagem-de-criativos/assets/${arq}`;
                          return (
                            <div
                              key={idx}
                              onClick={() => setLightboxSrc({ src: srcPath, isVideo: isVid })}
                              className="relative flex-none w-[72px] h-[96px] rounded-lg overflow-hidden border border-[#262626] bg-black cursor-zoom-in group"
                            >
                              {isVid ? (
                                <>
                                  <video src={srcPath} muted preload="metadata" className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white text-xs">
                                    ▶
                                  </div>
                                </>
                              ) : (
                                <img src={srcPath} loading="lazy" alt={f.nome} className="w-full h-full object-cover" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-[#a3a3a3] mb-3">{f.resumo}</p>

                    {f.vk && (
                      <div className="inline-block rounded-full border border-[#6b4fa0] bg-[#6b4fa0]/10 px-2 py-0.5 text-[10.5px] text-[#c9a8ff] mb-3">
                        📊 {f.vk}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[#1c1c1c] pt-3 mt-2">
                    <button
                      onClick={() => toggleDetails(f.id)}
                      className="flex items-center gap-1 text-xs font-semibold text-[#3dcc7e] hover:underline"
                    >
                      <span>{isOpen ? "Ocultar ficha" : "Ver ficha completa"}</span>
                      <span className={`transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}>›</span>
                    </button>

                    {isOpen && (
                      <div className="mt-3 space-y-3 text-xs border-t border-[#1c1c1c] pt-3">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6b6b]">Por que funciona</div>
                          <div className="mt-1 text-[#e5e5e5]">{f.porque}</div>
                        </div>

                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6b6b]">Quando usar</div>
                          <div className="mt-1 text-[#e5e5e5]">{f.quando}</div>
                        </div>

                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6b6b]">Como produzir</div>
                          <ul className="mt-1 list-disc pl-4 space-y-1 text-[#e5e5e5]">
                            {f.como.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6b6b]">Estrutura de copy</div>
                          <div className="mt-1 rounded-lg border border-dashed border-[#262626] bg-[#0a0a0a] p-2.5 font-mono text-[11px] text-[#a3a3a3]">
                            {f.copy}
                          </div>
                          {f.roteiros && f.roteiros.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {f.roteiros.map((rot, rIdx) => (
                                <a
                                  key={rIdx}
                                  href={`/modelagem-de-criativos/assets/${rot}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-[#a3a3a3] underline hover:text-white"
                                >
                                  Ver roteiro #{rIdx + 1} (.txt)
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Benchmark de Performance */}
        <section className="space-y-6 pt-4 border-t border-[#1c1c1c]">
          <div>
            <h2 className="text-xl font-bold text-white">Benchmark de Performance</h2>
            <p className="mt-1 text-sm text-[#a3a3a3]">
              Dados reais de mercado pra validar os formatos: o que de fato retém atenção e converte.
            </p>
            <p className="mt-1 text-xs text-[#6b6b6b]">
              Fonte: VK Metrics — Benchmark de Criativos, Q1 2026.
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STATS.map((s, idx) => (
              <div key={idx} className="rounded-xl border border-[#262626] bg-[#141414] p-4">
                <div className="text-2xl font-bold text-[#3dcc7e]">{s.num}</div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#6b6b6b]">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Metricas Row */}
          <div>
            <h3 className="text-sm font-bold text-white mb-1">Médias dos criativos vencedores</h3>
            <p className="text-xs text-[#a3a3a3] mb-3">O vídeo do criativo funciona como um funil: atenção inicial → retenção no corpo → conversão.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {METRICAS.map((m, idx) => (
                <div key={idx} className="rounded-xl border border-[#262626] bg-[#141414] p-4 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6b6b6b]">{m.nome}</div>
                    <div className="text-xs text-[#a3a3a3] mt-0.5">{m.sub}</div>
                    <div className="text-3xl font-bold text-white my-2">{m.valor}</div>
                    <div className="text-xs text-[#a3a3a3]">{m.desc}</div>
                  </div>
                  <div className="text-xs font-semibold text-[#3dcc7e] mt-3">{m.elite}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Ganchos Rank */}
          <div>
            <h3 className="text-sm font-bold text-white mb-1">Ganchos com maior retenção qualificada</h3>
            <p className="text-xs text-[#a3a3a3] mb-3">Tipos de abertura mais frequentes entre os anúncios de maior escala, ranqueados por retenção.</p>
            <div className="space-y-3">
              {GANCHOS.map((g, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="grid grid-cols-[180px_1fr_50px] items-center gap-3 text-xs">
                    <span className="font-medium text-[#e5e5e5] truncate">{g.nome}</span>
                    <div className="h-2 w-full rounded-full bg-[#1c1c1c] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#3dcc7e] to-[#2a9d5c]"
                        style={{ width: `${(g.valor / maxGanchoVal) * 100}%` }}
                      />
                    </div>
                    <span className="text-right text-[#a3a3a3] font-semibold">{g.valor}%</span>
                  </div>
                  <div className="text-[11px] text-[#6b6b6b] pl-[192px]">
                    → combina bem com: {g.relacionados}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hold Drivers */}
          <div>
            <h3 className="text-sm font-bold text-white mb-1">O que mais sustenta a retenção no corpo do vídeo</h3>
            <p className="text-xs text-[#a3a3a3] mb-3">Elementos de formato, cena e produção que mais ajudam a manter atenção (% de ganho sobre a média).</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {HOLD_DRIVERS.map((col, idx) => (
                <div key={idx} className="rounded-xl border border-[#262626] bg-[#141414] p-4">
                  <span className="inline-block rounded-full border border-[#3dcc7e]/30 px-2 py-0.5 text-[10px] font-semibold text-[#3dcc7e] mb-2">
                    {col.tagLabel}
                  </span>
                  <h4 className="text-sm font-bold text-white">{col.titulo}</h4>
                  <p className="text-xs text-[#6b6b6b] mb-3">{col.sub}</p>
                  <div className="divide-y divide-[#1c1c1c]">
                    {col.itens.map((it, iIdx) => (
                      <div key={iIdx} className="py-2 flex items-start justify-between gap-2 text-xs">
                        <div>
                          <div className="font-semibold text-white">{it.nome}</div>
                          <div className="text-[11px] text-[#6b6b6b] mt-0.5">{it.desc}</div>
                        </div>
                        <span className="font-bold text-[#3dcc7e] whitespace-nowrap">{it.lift}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ângulos de Copy */}
          <div>
            <h3 className="text-sm font-bold text-white mb-1">Ângulos de copy que mais vendem</h3>
            <p className="text-xs text-[#a3a3a3] mb-3">Argumentos de persuasão ranqueados por ROAS médio.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ANGULOS.map((a, idx) => (
                <div key={idx} className="rounded-xl border border-[#262626] bg-[#141414] p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#6b6b6b]">ÂNGULO #{a.rank} · {a.gasto} do gasto</span>
                      <span className="text-lg font-bold text-[#3dcc7e]">{a.roas}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1">{a.nome}</h4>
                    <p className="text-xs text-[#a3a3a3] mt-1 leading-relaxed">{a.desc}</p>

                    <details className="mt-2 text-xs">
                      <summary className="cursor-pointer font-semibold text-[#3dcc7e]">Ver prompt completo</summary>
                      <div className="mt-2 rounded-lg border border-dashed border-[#262626] bg-[#0a0a0a] p-2.5 font-mono text-[11px] text-[#a3a3a3] whitespace-pre-wrap">
                        {montarPrompt(a)}
                      </div>
                    </details>
                  </div>

                  <button
                    onClick={() => handleCopyPrompt(a, idx)}
                    className="w-full rounded-lg border border-[#3dcc7e]/30 py-2 text-xs font-semibold text-[#3dcc7e] hover:bg-[#3dcc7e]/10 transition flex items-center justify-center gap-1"
                  >
                    {copiedIndex === idx ? "Copiado ✓" : "Copiar prompt"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#1c1c1c] pt-6 text-center text-xs text-[#6b6b6b]">
          Uso interno · luminus OS
        </footer>
      </div>

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 cursor-zoom-out backdrop-blur-sm"
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-xl">
            {lightboxSrc.isVideo ? (
              <video src={lightboxSrc.src} controls autoPlay loop className="max-w-full max-h-[90vh] object-contain rounded-xl" />
            ) : (
              <img src={lightboxSrc.src} alt="Preview" className="max-w-full max-h-[90vh] object-contain rounded-xl" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
