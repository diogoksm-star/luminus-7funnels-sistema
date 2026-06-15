export type Stage =
  | "ProspecÃ§Ã£o"
  | "AplicaÃ§Ã£o"
  | "Call"
  | "Proposta"
  | "NegociaÃ§Ã£o"
  | "Fechado";

export type Product =
  | "FLUXO Essencial"
  | "FLUXO Core"
  | "FLUXO Scale"
  | "Projeto";

export type Owner = "Diogo" | "Marketing" | "IA" | "ProduÃ§Ã£o";

export type DeliveryStatus =
  | "A fazer"
  | "Em produÃ§Ã£o"
  | "Aguardando cliente"
  | "RevisÃ£o"
  | "Entregue";

export const pipelineStages: Stage[] = [
  "ProspecÃ§Ã£o",
  "AplicaÃ§Ã£o",
  "Call",
  "Proposta",
  "NegociaÃ§Ã£o",
  "Fechado",
];

export const contacts = [
  {
    id: "CT-001",
    name: "Marina Costa",
    business: "Mentoria Alpha",
    instagram: "@marinacosta",
    status: "Lead ativo",
    source: "Instagram quente",
    estimatedRevenue: "R$30k-80k",
    niche: "Mentoria de carreira",
    recommendedProduct: "FLUXO Essencial" as Product,
    lastInteraction: "Hoje",
  },
  {
    id: "CT-002",
    name: "Rafael Lima",
    business: "Financas para Autoridade Pratica",
    instagram: "@rafaellima",
    status: "Lead ativo",
    source: "IndicaÃ§Ã£o",
    estimatedRevenue: "R$80k-200k",
    niche: "EducaÃ§Ã£o financeira",
    recommendedProduct: "FLUXO Core" as Product,
    lastInteraction: "Hoje",
  },
  {
    id: "CT-003",
    name: "Paula Nunes",
    business: "Instituto Vertical",
    instagram: "@institutovertical",
    status: "Lead ativo",
    source: "LinkedIn",
    estimatedRevenue: "Acima de R$200k",
    niche: "FormaÃ§Ã£o executiva",
    recommendedProduct: "FLUXO Scale" as Product,
    lastInteraction: "AmanhÃ£",
  },
  {
    id: "CT-004",
    name: "AndrÃ© Rocha",
    business: "SaÃºde Premium",
    instagram: "@saudepremium",
    status: "Lead ativo",
    source: "Inbound orgÃ¢nico",
    estimatedRevenue: "R$80k-200k",
    niche: "Mentoria de saÃºde",
    recommendedProduct: "FLUXO Scale" as Product,
    lastInteraction: "Hoje",
  },
  {
    id: "CT-005",
    name: "Cliente exemplo",
    business: "OperaÃ§Ã£o piloto",
    instagram: "@clienteexemplo",
    status: "Cliente ativo",
    source: "Instagram frio",
    estimatedRevenue: "R$30k-80k",
    niche: "Consultoria",
    recommendedProduct: "FLUXO Core" as Product,
    lastInteraction: "Ontem",
  },
];

export const deals = [
  {
    id: "D-001",
    name: "Mentoria Alpha",
    contact: "Marina Costa",
    stage: "AplicaÃ§Ã£o" as Stage,
    product: "FLUXO Essencial" as Product,
    value: 7500,
    probability: 50,
    nextAction: "Analisar AplicaÃ§Ã£o luminus",
    nextActionDate: "Hoje",
    source: "Instagram quente",
  },
  {
    id: "D-002",
    name: "Financas para Autoridade Pratica",
    contact: "Rafael Lima",
    stage: "Call" as Stage,
    product: "FLUXO Core" as Product,
    value: 10500,
    probability: 75,
    nextAction: "Enviar resumo do diagnÃ³stico",
    nextActionDate: "Hoje",
    source: "IndicaÃ§Ã£o",
  },
  {
    id: "D-003",
    name: "Instituto Vertical",
    contact: "Paula Nunes",
    stage: "Proposta" as Stage,
    product: "FLUXO Scale" as Product,
    value: 14400,
    probability: 75,
    nextAction: "Follow-up sobre contrato",
    nextActionDate: "AmanhÃ£",
    source: "LinkedIn",
  },
  {
    id: "D-004",
    name: "SaÃºde Premium",
    contact: "AndrÃ© Rocha",
    stage: "NegociaÃ§Ã£o" as Stage,
    product: "FLUXO Scale" as Product,
    value: 14400,
    probability: 90,
    nextAction: "Validar condiÃ§Ãµes de pagamento",
    nextActionDate: "Hoje",
    source: "Inbound orgÃ¢nico",
  },
];

export const contracts = [
  {
    id: "C-001",
    client: "Cliente exemplo",
    product: "FLUXO Core" as Product,
    totalValue: 10500,
    mrr: 3500,
    status: "Ativo",
    renewal: "17 Nov",
    nextInvoice: "17 Jun",
  },
  {
    id: "C-002",
    client: "Instituto Vertical",
    product: "FLUXO Scale" as Product,
    totalValue: 14400,
    mrr: 4800,
    status: "Ativo",
    renewal: "02 Dez",
    nextInvoice: "02 Jun",
  },
];

export const projects = [
  {
    id: "P-001",
    name: "FLUXO Core - Cliente exemplo",
    product: "FLUXO Core" as Product,
    status: "Em produÃ§Ã£o",
    owner: "Diogo" as Owner,
    progress: 25,
    dueDate: "17 Jun",
    nextCall: "20 Mai",
  },
  {
    id: "P-002",
    name: "Projeto de Landing Page - Instituto Vertical",
    product: "Projeto" as Product,
    status: "Kick-off",
    owner: "ProduÃ§Ã£o" as Owner,
    progress: 10,
    dueDate: "28 Jun",
    nextCall: "22 Mai",
  },
  {
    id: "P-003",
    name: "FLUXO Scale - Instituto Vertical",
    product: "FLUXO Scale" as Product,
    status: "NÃ£o iniciado",
    owner: "Marketing" as Owner,
    progress: 0,
    dueDate: "02 Jul",
    nextCall: "Sem data",
  },
];

export const deliveries = [
  {
    id: "E-001",
    title: "Plano mensal - Cliente exemplo",
    project: "FLUXO Core - Cliente exemplo",
    type: "Documento",
    status: "A fazer" as DeliveryStatus,
    owner: "Diogo" as Owner,
    dueDate: "20 Mai",
    risk: "Hoje",
  },
  {
    id: "E-002",
    title: "Setup Meta Ads - Cliente exemplo",
    project: "FLUXO Core - Cliente exemplo",
    type: "Campanha Meta",
    status: "Em produÃ§Ã£o" as DeliveryStatus,
    owner: "Marketing" as Owner,
    dueDate: "22 Mai",
    risk: "No prazo",
  },
  {
    id: "E-003",
    title: "Fluxo WhatsApp - Cliente exemplo",
    project: "FLUXO Core - Cliente exemplo",
    type: "Fluxo WhatsApp",
    status: "Aguardando cliente" as DeliveryStatus,
    owner: "IA" as Owner,
    dueDate: "24 Mai",
    risk: "Cliente",
  },
  {
    id: "E-004",
    title: "LP principal - Instituto Vertical",
    project: "Projeto de Landing Page - Instituto Vertical",
    type: "LP",
    status: "Em produÃ§Ã£o" as DeliveryStatus,
    owner: "ProduÃ§Ã£o" as Owner,
    dueDate: "28 Mai",
    risk: "No prazo",
  },
];

export const posts = [
  {
    id: "POST-01",
    title: "O problema da maioria dos negocios com demanda nao e audiencia.",
    format: "Imagem",
    pillar: "Autoridade",
    status: "Roteiro pronto",
    publishDate: "20 Mai",
  },
  {
    id: "POST-02",
    title: "Por que mais trÃ¡fego nÃ£o resolve um funil quebrado.",
    format: "Carrossel",
    pillar: "EducaÃ§Ã£o",
    status: "Roteiro pronto",
    publishDate: "22 Mai",
  },
  {
    id: "POST-03",
    title: "As 5 camadas de uma operaÃ§Ã£o digital que escala.",
    format: "Carrossel",
    pillar: "EducaÃ§Ã£o",
    status: "Ideia",
    publishDate: "25 Mai",
  },
];

export const revenue = [
  {
    id: "R-001",
    description: "FLUXO Core - Cliente exemplo - MÃªs 1",
    type: "Mensalidade FLUXO",
    value: 3500,
    dueDate: "17 Mai",
    status: "Previsto",
  },
  {
    id: "R-002",
    description: "FLUXO Scale - Instituto Vertical - MÃªs 1",
    type: "Mensalidade FLUXO",
    value: 4800,
    dueDate: "02 Jun",
    status: "Confirmado",
  },
  {
    id: "R-003",
    description: "Projeto de Landing Page - Instituto Vertical - Entrada",
    type: "Entrada de projeto",
    value: 2400,
    dueDate: "02 Jun",
    status: "Confirmado",
  },
];

export const documents = [
  {
    id: "DOC-001",
    title: "Marca e Posicionamento",
    area: "Institucional",
    source: "marca/luminus/luminus_brand_guide.md",
    status: "Importado",
    owner: "Diogo" as Owner,
  },
  {
    id: "DOC-002",
    title: "Produtos e EntregÃ¡veis",
    area: "Comercial",
    source: "comercial/7_funnels_produtos_entregaveis.md",
    status: "Importado",
    owner: "Diogo" as Owner,
  },
  {
    id: "DOC-003",
    title: "Manual Operacional",
    area: "Operacional",
    source: "operacional/7_funnels_manual_operacional.md",
    status: "Importado",
    owner: "Diogo" as Owner,
  },
  {
    id: "DOC-004",
    title: "SOP Onboarding de cliente",
    area: "Operacional",
    source: "manual operacional",
    status: "A estruturar",
    owner: "IA" as Owner,
  },
  {
    id: "DOC-005",
    title: "SOP Projeto de ImplementaÃ§Ã£o",
    area: "Operacional",
    source: "manual operacional",
    status: "A estruturar",
    owner: "ProduÃ§Ã£o" as Owner,
  },
  {
    id: "DOC-006",
    title: "SOP OperaÃ§Ã£o recorrente FLUXO",
    area: "Operacional",
    source: "manual operacional",
    status: "A estruturar",
    owner: "Marketing" as Owner,
  },
];

export const fmtCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);

export const totals = {
  pipeline: deals.reduce(
    (acc, deal) => acc + deal.value * (deal.probability / 100),
    0,
  ),
  mrr: contracts.reduce((acc, contract) => acc + contract.mrr, 0),
  revenueThisMonth: revenue.reduce((acc, item) => acc + item.value, 0),
  activeClients: contracts.filter((contract) => contract.status === "Ativo")
    .length,
  openDeliveries: deliveries.filter((delivery) => delivery.status !== "Entregue")
    .length,
  leads: contacts.filter((contact) => contact.status === "Lead ativo").length,
  documents: documents.length,
};


