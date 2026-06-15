export type PipelineStage =
  | "Aplicacao"
  | "Fit aprovado"
  | "Diagnostico"
  | "Proposta"
  | "Fechamento"
  | "Cliente";

export type LeadPriority = "Alta" | "Media" | "Baixa";

export type LeadStatus =
  | "Novo"
  | "Aprovado"
  | "Diagnostico marcado"
  | "Proposta enviada"
  | "Contrato"
  | "Recusado";

export const pipelineStages: PipelineStage[] = [
  "Aplicacao",
  "Fit aprovado",
  "Diagnostico",
  "Proposta",
  "Fechamento",
  "Cliente",
];

export const applications = [
  {
    id: "APP-001",
    name: "Marina Costa",
    business: "Mentoria Alpha",
    niche: "Mentoria de carreira para liderancas",
    source: "Instagram",
    revenue: "R$30k a R$80k",
    ticket: "R$2.000 a R$5.000",
    acquisition: "Conteudo organico + indicacao",
    bottleneck: "Pagina ou formulario",
    budget: "R$5.000 a R$20.000",
    score: 82,
    priority: "Alta" as LeadPriority,
    status: "Novo" as LeadStatus,
    stage: "Aplicacao" as PipelineStage,
    recommendedProduct: "FLUXO Essencial",
    value: 7500,
    probability: 35,
    nextAction: "Analisar aplicacao e decidir se libera diagnostico.",
    nextActionDate: "Hoje",
    lastTouch: "29 Mai",
    notes:
      "Oferta validada, demanda organica e dor clara no pos-clique. Precisa checar margem e capacidade de midia.",
  },
  {
    id: "APP-002",
    name: "Rafael Lima",
    business: "Financas para Autoridade Pratica",
    niche: "Educacao financeira high ticket",
    source: "Indicacao",
    revenue: "R$80k a R$200k",
    ticket: "R$5.000 a R$10.000",
    acquisition: "Trafego pago + base propria",
    bottleneck: "Dados",
    budget: "R$20.000 a R$50.000",
    score: 91,
    priority: "Alta" as LeadPriority,
    status: "Diagnostico marcado" as LeadStatus,
    stage: "Diagnostico" as PipelineStage,
    recommendedProduct: "FLUXO Core",
    value: 10500,
    probability: 70,
    nextAction: "Preparar roteiro do diagnostico com foco em tracking e funil.",
    nextActionDate: "Hoje",
    lastTouch: "29 Mai",
    notes:
      "Ja investe em ads, tem ticket bom e suspeita de dados ruins. Forte candidato para Core + Tracking.",
  },
  {
    id: "APP-003",
    name: "Paula Nunes",
    business: "Instituto Vertical",
    niche: "Formacao executiva",
    source: "LinkedIn",
    revenue: "Acima de R$200k",
    ticket: "Acima de R$10.000",
    acquisition: "Prospeccao ativa + indicacao",
    bottleneck: "Handoff comercial",
    budget: "Acima de R$50.000",
    score: 88,
    priority: "Alta" as LeadPriority,
    status: "Proposta enviada" as LeadStatus,
    stage: "Proposta" as PipelineStage,
    recommendedProduct: "FLUXO Scale",
    value: 14400,
    probability: 75,
    nextAction: "Follow-up da proposta e alinhar projeto de landing page.",
    nextActionDate: "Amanha",
    lastTouch: "28 Mai",
    notes:
      "Operacao madura, venda consultiva e necessidade de visao por canal. Projeto de LP pode entrar junto.",
  },
  {
    id: "APP-004",
    name: "Andre Rocha",
    business: "Saude Premium",
    niche: "Clinica premium e mentoria em saude",
    source: "YouTube",
    revenue: "R$80k a R$200k",
    ticket: "R$2.000 a R$5.000",
    acquisition: "Trafego pago irregular",
    bottleneck: "Follow-up",
    budget: "R$20.000 a R$50.000",
    score: 79,
    priority: "Media" as LeadPriority,
    status: "Aprovado" as LeadStatus,
    stage: "Fit aprovado" as PipelineStage,
    recommendedProduct: "FLUXO Core",
    value: 10500,
    probability: 55,
    nextAction: "Enviar convite para diagnostico.",
    nextActionDate: "Hoje",
    lastTouch: "29 Mai",
    notes:
      "Tem demanda, mas follow-up comercial pode ser gargalo fora do escopo principal. Diagnostico deve filtrar isso.",
  },
  {
    id: "APP-005",
    name: "Guto Ziani",
    business: "Escola Guto Ziani",
    niche: "Educacao em gastronomia",
    source: "Rede quente",
    revenue: "R$80k a R$200k",
    ticket: "R$2.000 a R$5.000",
    acquisition: "Conteudo organico + lancamento",
    bottleneck: "Aquisicao previsivel",
    budget: "R$20.000 a R$50.000",
    score: 86,
    priority: "Alta" as LeadPriority,
    status: "Contrato" as LeadStatus,
    stage: "Fechamento" as PipelineStage,
    recommendedProduct: "FLUXO Scale",
    value: 14400,
    probability: 90,
    nextAction: "Validar contrato e data de onboarding.",
    nextActionDate: "Hoje",
    lastTouch: "29 Mai",
    notes:
      "Autoridade forte e oportunidade de produto educacional. Precisa transformar audiencia em aquisicao recorrente.",
  },
  {
    id: "APP-006",
    name: "Cliente Exemplo",
    business: "Operacao piloto",
    niche: "Consultoria B2B",
    source: "Instagram",
    revenue: "R$30k a R$80k",
    ticket: "R$5.000 a R$10.000",
    acquisition: "Indicacao + base propria",
    bottleneck: "Dados",
    budget: "R$5.000 a R$20.000",
    score: 84,
    priority: "Alta" as LeadPriority,
    status: "Contrato" as LeadStatus,
    stage: "Cliente" as PipelineStage,
    recommendedProduct: "FLUXO Core",
    value: 10500,
    probability: 100,
    nextAction: "Acompanhar primeira semana de operacao.",
    nextActionDate: "Amanha",
    lastTouch: "28 Mai",
    notes:
      "Cliente ativo em ciclo inicial. Usar como modelo de rotina, entregas e dashboard.",
  },
];

export const diagnostics = [
  {
    id: "DG-001",
    lead: "Rafael Lima",
    date: "29 Mai",
    focus: "Tracking, funil por etapa e qualidade do lead.",
    output: "Recomendar Core + Projeto de Tracking se dados estiverem inconsistentes.",
  },
  {
    id: "DG-002",
    lead: "Andre Rocha",
    date: "30 Mai",
    focus: "Separar problema de aquisicao de problema de atendimento/follow-up.",
    output: "Aprovar Core apenas se houver dono comercial do lado do cliente.",
  },
];

export const proposals = [
  {
    id: "PROP-001",
    lead: "Paula Nunes",
    product: "FLUXO Scale + Projeto de Landing Page",
    value: 17400,
    sentAt: "28 Mai",
    nextAction: "Follow-up e ajuste de prazo de implementacao.",
    status: "Em aberto",
  },
  {
    id: "PROP-002",
    lead: "Guto Ziani",
    product: "FLUXO Scale",
    value: 14400,
    sentAt: "29 Mai",
    nextAction: "Contrato e onboarding.",
    status: "Aceite verbal",
  },
];

export const activeClients = [
  {
    id: "CL-001",
    name: "Cliente Exemplo",
    product: "FLUXO Core",
    mrr: 3500,
    onboarding: "Semana 1",
    nextMilestone: "Primeira leva de criativos + tracking validado.",
    risk: "No prazo",
  },
  {
    id: "CL-002",
    name: "Instituto Vertical",
    product: "FLUXO Scale",
    mrr: 4800,
    onboarding: "Pre-onboarding",
    nextMilestone: "Contrato assinado + projeto de LP.",
    risk: "Aguardando cliente",
  },
];

export const fmtCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);

export const commercialTotals = {
  activeApplications: applications.filter((app) => app.stage !== "Cliente").length,
  highPriority: applications.filter((app) => app.priority === "Alta" && app.stage !== "Cliente").length,
  weightedPipeline: applications.reduce(
    (sum, app) => sum + app.value * (app.probability / 100),
    0,
  ),
  mrr: activeClients.reduce((sum, client) => sum + client.mrr, 0),
  actionsToday: applications.filter((app) => app.nextActionDate === "Hoje").length,
  openProposals: proposals.filter((proposal) => proposal.status !== "Fechado").length,
};

