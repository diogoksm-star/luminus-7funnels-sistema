export const brandBeliefs = [
  "Autoridade pratica sem sistema vira conteudo.",
  "Marketing sem sistema e so barulho.",
  "Crescimento sem infraestrutura gera caos.",
  "Monetizacao e engenharia.",
  "Negocios com demanda nao precisam so de mais audiencia. Precisam de caminho de venda.",
];

export const fitSignals = [
  "Receita acima de R$30 mil/mes ou demanda consistente.",
  "Oferta validada com vendas recentes.",
  "Autoridade pratica, reputacao ou audiencia em torno de um conhecimento vendavel.",
  "Canal ativo: organico, pago, indicacao ou base propria.",
  "Disposicao para organizar processo comercial.",
  "Orcamento para fee + midia por 90 dias.",
];

export const disqualifiers = [
  "Quer comecar do zero.",
  "Nao tem oferta validada.",
  "Quer apenas mais seguidores.",
  "Nao aceita organizar follow-up e atendimento.",
  "Ticket baixo sem LTV ou recorrencia possivel.",
];

export const painPoints = [
  "Campanhas ate rodam, mas o resultado oscila e ninguem sabe o porque.",
  "Criativos sao produzidos sem hipotese clara de argumento, publico ou oferta.",
  "A landing page nao sustenta a promessa do anuncio nem filtra a intencao.",
  "Lead entra, mas ninguem sabe se ele tem fit, urgencia ou capacidade de compra.",
  "Pixel, eventos e tags existem pela metade, ou ninguem confia nos dados.",
  "Relatorio mostra metrica, mas nao diz qual decisao tomar no proximo ciclo.",
  "Mais verba entra em cima de uma estrutura que ainda nao provou consistencia.",
];

export const operationMap = [
  {
    title: "Aquisicao",
    body: "Meta, Google, orcamento, publico e intencao. Cada campanha precisa responder uma pergunta.",
  },
  {
    title: "Criativo",
    body: "Pecas testam argumentos, nao apenas formatos. O criativo e a primeira etapa da venda.",
  },
  {
    title: "Pagina",
    body: "A promessa do anuncio vira mecanismo, prova e proximo passo mensuravel.",
  },
  {
    title: "Tracking",
    body: "Pixel, eventos, GA4 e funil precisam mostrar onde o resultado nasce ou quebra.",
  },
  {
    title: "Proximo teste",
    body: "O dado vira decisao: ajustar canal, argumento, pagina, oferta ou ritmo de midia.",
  },
];

export const fluxoPlans = [
  {
    name: "FLUXO Essencial",
    publicName: "Organizar crescimento",
    price: "R$2.500",
    icp: "R$30-50k/mes",
    highlight: false,
    summary:
      "Para negocio com uma oferta principal e um canal dominante que precisa estruturar o caminho basico entre campanha, pagina, lead e conversa.",
    bestFor: [
      "Trafego ainda nao testado de forma estruturada",
      "Uma oferta clara, sem campanha consistente",
      "Primeira operacao recorrente com leitura real",
    ],
    deliverables: [
      ["Aquisicao", "Gestao de 1 canal dominante"],
      ["Criativos", "20 criativos/mes"],
      ["Conversao", "1 landing page, formulario ou fluxo"],
      ["Inteligencia", "Tracking basico configurado ou validado"],
      ["Ritmo", "1 call estrategica/mes + WhatsApp da equipe"],
    ],
  },
  {
    name: "FLUXO Core",
    publicName: "Aquisicao + conversao",
    price: "R$3.500",
    icp: "R$40-100k/mes",
    highlight: true,
    summary:
      "O plano default da casa. Para operacoes com oferta validada que precisam conectar canal, criativo, pagina, qualificacao e decisao.",
    bestFor: [
      "Ja tem trafego, mas sem resultado consistente",
      "Sabe que perde venda na pagina ou na conversa",
      "Precisa parar de decidir no feeling",
    ],
    deliverables: [
      ["Aquisicao", "Gestao de 1 canal dominante"],
      ["Criativos", "25 criativos/mes testando argumentos"],
      ["Conversao", "Ate 2 paginas ou fluxos"],
      ["Inteligencia", "Pixel, eventos e leitura de funil por etapa"],
      ["Ritmo", "2 calls estrategicas/mes + dashboard de decisao"],
    ],
  },
  {
    name: "FLUXO Scale",
    publicName: "Operacao integrada",
    price: "R$4.800",
    icp: "R$80-200k/mes",
    highlight: false,
    summary:
      "Para operacao madura: dois canais, duas ofertas ou necessidade de handoff comercial estruturado.",
    bestFor: [
      "Opera Meta + Google ou duas ofertas simultaneas",
      "Tem closer, atendimento ou time comercial",
      "Precisa medir por canal, oferta e etapa",
    ],
    deliverables: [
      ["Aquisicao", "2 canais ou 2 ofertas em 1 canal"],
      ["Criativos", "30 criativos/mes com bateria de angulos"],
      ["Conversao", "Ate 2 paginas ou fluxos"],
      ["Inteligencia", "CAC, CPL e funil completo por oferta"],
      ["Ritmo", "4 calls estrategicas/mes + SLA mesmo dia util"],
    ],
  },
];

export const implementationProjects = [
  {
    name: "Projeto de Oferta",
    trigger: "A oferta existe, mas nao fecha.",
    price: "R$2.500-4.000",
    deadline: "10 dias uteis",
  },
  {
    name: "Projeto de Landing Page",
    trigger: "Nao tem pagina. Ou a pagina nao converte.",
    price: "R$1.800-3.000",
    deadline: "7 dias uteis",
  },
  {
    name: "Projeto de Tracking",
    trigger: "Investe em ads sem saber de onde vem cada venda.",
    price: "R$1.200-1.800",
    deadline: "5 dias uteis",
  },
  {
    name: "Projeto de Automacao",
    trigger: "Tem lead chegando mas nenhuma sequencia rodando depois.",
    price: "R$2.000-3.000",
    deadline: "10 dias uteis",
  },
];

export const entrySteps = [
  {
    title: "Aplicacao de fit",
    description: "Contexto da operacao, oferta, ticket, canais atuais e meta de crescimento.",
  },
  {
    title: "Score e triagem",
    description: "Separamos falta de trafego de problema de canal, criativo, pagina, tracking ou oferta.",
  },
  {
    title: "Diagnostico da operacao",
    description: "Leitura de oferta, pagina, conta, criativos, dados e caminho de conversao.",
  },
  {
    title: "Proposta e escopo",
    description: "FLUXO Essencial, Core ou Scale, definido pelo que precisa ser operado agora.",
  },
  {
    title: "Onboarding e operacao",
    description: "Acessos, briefing, setup de medicao, contas, paginas e primeiros ciclos de teste.",
  },
];

export const proofSignals = [
  ["4", "anos de operacao"],
  ["R$2M+", "investidos em midia"],
  ["R$10M+", "em resultados gerados"],
  ["40+", "operacoes atendidas"],
  ["R$350k", "faturamento em um unico mes"],
];

export const caseStudies = [
  {
    name: "Rafael Yorik",
    segment: "Sistemas de vendas",
    image: "/cases/rafael-yorik.jpeg",
    status: "Cliente atual",
    metrics: [
      ["R$350k", "em 1 mes"],
      ["60x", "retorno sobre midia"],
    ],
    description:
      "Operacao ativa desde 2023. Com R$10k investidos em midia, chegamos a R$350k de faturamento em um unico mes.",
  },
  {
    name: "Dra. Ana Carla",
    segment: "Saude / Ginecologia",
    image: "/cases/ana-carla.jpeg",
    metrics: [
      ["R$50k/mes", "recorde da clinica"],
      ["16x", "ROI com R$3k investidos"],
    ],
    description:
      "Clinica saiu de R$15k para R$50k/mes em 2 meses, criando novo recorde historico com aquisicao local.",
  },
  {
    name: "Clube Carvao",
    segment: "Alta gastronomia",
    image: "/cases/clube-carvao.jpeg",
    status: "Cliente atual",
    metrics: [
      ["7x", "aumento na conversao"],
      ["30 dias", "sem aumentar verba"],
    ],
    description:
      "Negocio real de eventos premium. Ajustamos caminho de campanha, lead e qualificacao para transformar demanda em oportunidade comercial.",
  },
  {
    name: "Colegio Sophos",
    segment: "Educacao basica",
    image: "/cases/colegio-sophos.jpeg",
    metrics: [
      ["450", "matriculas"],
      ["60 dias", "pre-matricula"],
    ],
    description:
      "Maior volume de matriculas da historia da instituicao em fase de pre-matricula, com captacao local estruturada.",
  },
  {
    name: "Dicas do Padrinho",
    segment: "Mentoria high ticket",
    image: "/cases/dicas-do-padrinho.jpeg",
    metrics: [
      ["R$500", "custo por venda"],
      ["R$10k", "ticket da mentoria"],
    ],
    description:
      "Captacao high ticket para mentoria de R$10k, com ROI de 20x por transacao fechada.",
  },
  {
    name: "BR360",
    segment: "Imoveis de alto padrao",
    image: "/cases/br360.jpeg",
    metrics: [
      ["R$15", "CPL"],
      ["R$500k", "ticket do imovel"],
    ],
    description:
      "Campanha para empreendimento de alto padrao, captando leads qualificados para imoveis na faixa de R$500k.",
  },
  {
    name: "Leonardo Hunt",
    segment: "Educacao financeira",
    image: "/cases/leonardo-hunt.jpeg",
    status: "Cliente atual",
    metrics: [
      ["10x", "retorno medio"],
      ["High ticket", "mentoria"],
    ],
    description:
      "Captacao para escola de opcoes e investimentos, com retorno medio de 10x sobre custo de aquisicao por venda.",
  },
  {
    name: "Esquematiza Ai",
    segment: "EdTech / concursos",
    image: "/cases/esquematiza-ai.jpeg",
    metrics: [
      ["2x", "ROI medio"],
      ["DR", "venda direta"],
    ],
    description:
      "Estruturacao de direct response e otimizacao de landing page para venda previsivel, sem depender apenas de pico.",
  },
  {
    name: "Guto Ziani",
    segment: "Alta gastronomia / educacional",
    image: "/cases/guto-ziani.jpeg",
    status: "Cliente atual",
    metrics: [
      ["Em lancamento", "produto educacional"],
      ["253k", "seguidores"],
    ],
    description:
      "Autoridade pratica em gastronomia transformada em produto educacional, com operacao de aquisicao, campanha e leitura de conversao.",
  },
];

export const operationGroups = [
  {
    title: "Autoridade pratica e educacional",
    items: [
      ["Rafael Yorik", "Meta Ads, captacao de leads qualificados, funil completo e suporte estrategico ao fundador."],
      ["Raniere Oliveira", "Funis de captacao, automacao de comunicacao e roteiro estrategico."],
      ["Leonardo Hunt", "Captacao para mentoria e escola de investimentos."],
      ["Dicas do Padrinho", "Captacao high ticket para mentoria de R$10k."],
      ["Rubia Guerra", "Captacao de alunos para mentoria de ingles."],
    ],
  },
  {
    title: "Local e servicos premium",
    items: [
      ["Dra. Ana Carla", "Captacao de pacientes via Meta Ads e WhatsApp."],
      ["Colegio Sophos", "Captacao de alunos e recuperacao do site institucional."],
      ["BR360", "Leads qualificados para venda imobiliaria de alto padrao."],
      ["Clube Carvao", "Ajuste de conversao e aquisicao para eventos de alta gastronomia."],
    ],
  },
  {
    title: "Direct response e operacoes digitais",
    items: [
      ["Vital Health", "Operacao internacional de nutraceuticos com site, pixel e checkout construidos do zero."],
      ["Athena", "Aquisicao para SaaS e funil de conversao."],
      ["Esquematiza Ai", "DR com branding, landing page e configuracoes completas de campanha."],
      ["Guto Ziani", "Produto educacional a partir de autoridade pratica em alta gastronomia."],
    ],
  },
];
