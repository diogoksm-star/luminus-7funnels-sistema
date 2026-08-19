export const brandBeliefs = [
  "Reputacao sem caminho de venda vira conteudo.",
  "Trafego sem sistema acelera vazamento.",
  "Crescimento sem infraestrutura gera caos.",
  "Lead barato que nao vira conversa custa caro.",
  "Negocios com demanda precisam fazer cada oportunidade chegar mais perto da venda.",
];

export const fitSignals = [
  "Receita acima de R$30 mil/mes ou demanda consistente.",
  "Oferta validada com vendas recentes.",
  "Reputacao, audiencia ou demanda em torno de um conhecimento vendavel.",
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
  "O lead clica, mas a pagina nao prepara a conversa.",
  "O formulario coleta contato, mas nao filtra intencao.",
  "O WhatsApp comeca do zero e precisa reconstruir a venda inteira.",
  "O atendimento perde contexto entre uma etapa e outra.",
  "A campanha gera volume, mas nao separa curioso de oportunidade real.",
  "Voce ve CPL, CTR, alcance e leads, mas continua sem saber o que ajustar.",
  "Mais verba entra antes da operacao provar que consegue converter melhor.",
];

export const operationMap = [
  {
    title: "Atrair intencao",
    body: "Campanhas e criativos testam publicos, promessas e angulos para trazer gente com chance real de comprar.",
  },
  {
    title: "Preparar a conversa",
    body: "A pagina continua a promessa do anuncio, entrega contexto, prova valor e conduz para o proximo passo.",
  },
  {
    title: "Filtrar oportunidade",
    body: "Formularios e fluxos ajudam a separar curiosidade de intencao comercial.",
  },
  {
    title: "Medir o caminho",
    body: "Pixel, eventos, GA4, CRM e funil mostram onde o resultado nasce, trava ou morre.",
  },
  {
    title: "Decidir o proximo teste",
    body: "O dado vira decisao: ajustar campanha, criativo, pagina, filtro, atendimento, follow-up ou verba.",
  },
];

export const fluxoScope = [
  {
    tier: "Piso",
    price: "R$4.000",
    highlight: false,
    summary: "Ponto de entrada da agencia — organiza o basico entre campanha, pagina e conversa.",
    deliverables: [
      ["Aquisicao", "Google Ads + Meta Ads"],
      ["Criativos", "Volume base — estatico, video ou misto"],
      ["Conversao", "Landing pages"],
      ["Comunicação", "Calls estrategicas + WhatsApp da equipe"],
    ],
  },
  {
    tier: "Escopo ampliado",
    price: "R$6.000",
    highlight: true,
    summary: "Para quem opera mais de um canal e quer mais profundidade de criativo, pagina e opcionalmente IA.",
    deliverables: [
      ["Aquisicao", "Google + Meta + TikTok (3 canais)"],
      ["Criativos", "Mais volume, testando argumentos"],
      ["Conversao", "Mais landing pages/fluxos"],
      ["Sistema de IA", "Componente de atendimento/qualificacao (opcional)"],
    ],
  },
  {
    tier: "Escopo profundo",
    price: "Acima de R$6.000",
    highlight: false,
    summary: "Quando o diagnostico aponta implementacao pesada — oferta, automacao ou tracking do zero — o escopo (e o preco) sobem junto.",
    deliverables: [
      ["Aquisicao", "Mais canais e frentes, calibrado por diagnostico"],
      ["Implementacao", "Oferta, automacao, tracking avancado — dentro do escopo, nao cobrado a parte"],
      ["Conversao", "Escopo completo conforme necessidade"],
      ["Comunicação", "Cadencia mais intensa"],
    ],
  },
];

export const luminusScale = {
  name: "Luminus Scale",
  publicName: "Coproducao",
  tagline: "Sem fee fixo. A luminus ganha % sobre a receita que a estrategia gera.",
  summary:
    "Para experts e operacoes com audiencia ou base propria e relacao de confianca ja estabelecida. A luminus entra como socia de crescimento: estrategia, trafego, criativos, paginas, infraestrutura e tracking, remunerada por porcentagem sobre a receita bruta gerada — nao por fee mensal fixo.",
  bestFor: [
    "Ja tem audiencia ou base propria — nao parte do zero de awareness.",
    "Relacao de confianca estabelecida (e sociedade, nao so contrato de servico).",
    "Escopo full-service sob demanda: funil, criativos, paginas, infraestrutura, tracking.",
    "Remuneracao negociada caso a caso — fixo + % reduzido, ou % plena sem fixo.",
  ],
  caseReference: "Primeiro caso real: WiseChats (Allan Moreno), fechado ago/2026.",
};

export const implementationNote =
  "Implementacao (oferta, landing page, tracking, automacao) nao e mais projeto avulso com preco proprio — a partir de ago/2026, faz parte do escopo do FLUXO. Quando o diagnostico aponta necessidade de implementacao, o investimento mensal sobe pra cima da regua (R$6k+), em vez de virar cobranca separada.";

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
    description: "Analisamos onde a venda pode estar escapando: anuncio, pagina, formulario, WhatsApp, CRM, follow-up ou dados.",
  },
  {
    title: "Proposta e escopo",
    description: "Calibramos o escopo do FLUXO (a partir de R$4.000/mes) ou indicamos Luminus Scale (coproducao) quando fizer mais sentido.",
  },
  {
    title: "Onboarding e operacao",
    description: "Entram acessos, briefing, setup de medicao, contas, paginas e primeiros ciclos de teste.",
  },
];

export const proofSignals = [
  ["4", "anos de operacao"],
  ["R$2M+", "investidos em midia"],
  ["R$10M+", "em resultados gerados"],
  ["40+", "operacoes atendidas"],
  ["7x", "melhora de conversao em case real"],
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
    breakdown: [
      ["Problema", "Escalar aquisicao sem perder leitura de funil."],
      ["Ajuste", "Campanhas, paginas e acompanhamento por ciclo de conversao."],
      ["Resultado", "R$350k em um unico mes com R$10k de midia."],
    ],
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
    breakdown: [
      ["Problema", "Demanda local existia, mas a captacao nao sustentava crescimento."],
      ["Ajuste", "Campanha local, promessa alinhada e caminho direto para atendimento."],
      ["Resultado", "R$50k/mes em 2 meses, novo recorde da clinica."],
    ],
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
      "Negocio real de eventos premium. Ajustamos estrutura de campanha, foco e qualificacao para transformar demanda em oportunidade comercial.",
    breakdown: [
      ["Problema", "Lead chegava, mas a conversao comercial estava abaixo do potencial."],
      ["Ajuste", "Reestrutura de campanha, foco em intencao e filtro de qualificacao."],
      ["Resultado", "Conversao saiu de 1% para 7% sem aumentar verba."],
    ],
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
    breakdown: [
      ["Problema", "Periodo de pre-matricula precisava de volume e previsibilidade."],
      ["Ajuste", "Captacao local com promessa clara e rotina de acompanhamento."],
      ["Resultado", "450 matriculas em 60 dias."],
    ],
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
    breakdown: [
      ["Problema", "Atrair lead com capacidade para mentoria high ticket."],
      ["Ajuste", "Campanha e qualificacao orientadas para intencao de compra."],
      ["Resultado", "R$500 de custo por venda para ticket de R$10k."],
    ],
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
    breakdown: [
      ["Problema", "Gerar interessados reais para ticket imobiliario alto."],
      ["Ajuste", "Criativos e segmentacao para lead com perfil de compra."],
      ["Resultado", "CPL medio de R$15 para imovel de R$500k."],
    ],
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
    breakdown: [
      ["Problema", "Diferenciar lead curioso de lead pronto para mentoria."],
      ["Ajuste", "Campanhas de captacao com leitura de fit e intencao."],
      ["Resultado", "Retorno medio de 10x sobre aquisicao por venda."],
    ],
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
    breakdown: [
      ["Problema", "Venda direta precisava de argumento mais claro."],
      ["Ajuste", "Landing page, direct response e leitura de conversao."],
      ["Resultado", "ROI medio 2x em venda direta."],
    ],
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
      "Reputacao em gastronomia transformada em produto educacional, com operacao de aquisicao, campanha e leitura de conversao.",
    breakdown: [
      ["Problema", "Transformar reputacao e audiencia em produto educacional."],
      ["Ajuste", "Oferta, campanha, pagina e leitura de conversao do lancamento."],
      ["Resultado", "Operacao educacional em construcao a partir de autoridade real."],
    ],
  },
];

export const operationGroups = [
  {
    title: "Reputacao e educacional",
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
      ["Guto Ziani", "Produto educacional a partir de reputacao real em alta gastronomia."],
    ],
  },
];
