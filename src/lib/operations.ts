export type ProjectStatus =
  | "Pre-onboarding"
  | "Onboarding"
  | "Em producao"
  | "Aguardando cliente"
  | "Ativo"
  | "Concluido";

export type DeliveryStatus =
  | "A fazer"
  | "Em producao"
  | "Revisao"
  | "Aguardando cliente"
  | "Entregue";

export type Owner = "Diogo" | "Marketing" | "IA" | "Producao";

export type Risk = "Hoje" | "No prazo" | "Aguardando cliente" | "Atrasado";

export type RevenueStatus = "Previsto" | "Confirmado" | "Recebido" | "Atrasado";

export const operationProjects = [
  {
    id: "OP-001",
    client: "Cliente Exemplo",
    name: "FLUXO Core - Ciclo 01",
    product: "FLUXO Core",
    status: "Onboarding" as ProjectStatus,
    owner: "Diogo" as Owner,
    progress: 42,
    startDate: "29 Mai",
    dueDate: "12 Jun",
    nextCall: "03 Jun",
    nextMilestone: "Tracking validado + primeira leva de criativos no ar.",
    scope: ["1 canal dominante", "25 criativos/mes", "Ate 2 paginas ou fluxos", "Dashboard de decisao"],
    risk: "No prazo" as Risk,
  },
  {
    id: "OP-002",
    client: "Instituto Vertical",
    name: "Projeto de Landing Page",
    product: "Projeto de Implementacao",
    status: "Aguardando cliente" as ProjectStatus,
    owner: "Producao" as Owner,
    progress: 28,
    startDate: "28 Mai",
    dueDate: "07 Jun",
    nextCall: "31 Mai",
    nextMilestone: "Receber assets e aprovar wireframe da pagina.",
    scope: ["Diagnostico do argumento", "Copy e design", "Publicacao da pagina", "Evento de conversao"],
    risk: "Aguardando cliente" as Risk,
  },
  {
    id: "OP-003",
    client: "Instituto Vertical",
    name: "FLUXO Scale - Pre-onboarding",
    product: "FLUXO Scale",
    status: "Pre-onboarding" as ProjectStatus,
    owner: "Marketing" as Owner,
    progress: 12,
    startDate: "02 Jun",
    dueDate: "02 Jul",
    nextCall: "A definir",
    nextMilestone: "Contrato assinado, acesso as contas e mapa de canais.",
    scope: ["2 canais ou 2 ofertas", "30 criativos/mes", "CAC e CPL por oferta", "Handoff comercial"],
    risk: "Hoje" as Risk,
  },
  {
    id: "OP-004",
    client: "Guto Ziani",
    name: "Arquitetura de aquisicao educacional",
    product: "FLUXO Scale",
    status: "Onboarding" as ProjectStatus,
    owner: "Diogo" as Owner,
    progress: 18,
    startDate: "30 Mai",
    dueDate: "30 Jun",
    nextCall: "04 Jun",
    nextMilestone: "Mapa da oferta educacional + briefing de campanha.",
    scope: ["Oferta educacional", "Criativos por angulo", "Pagina de aplicacao", "Leitura por canal"],
    risk: "No prazo" as Risk,
  },
];

export const deliveries = [
  {
    id: "DEL-001",
    title: "Mapa de operacao do Ciclo 01",
    project: "FLUXO Core - Ciclo 01",
    client: "Cliente Exemplo",
    type: "Documento",
    owner: "Diogo" as Owner,
    status: "Revisao" as DeliveryStatus,
    dueDate: "30 Mai",
    risk: "Hoje" as Risk,
    note: "Validar tese, gargalo principal e ordem dos testes.",
  },
  {
    id: "DEL-002",
    title: "Setup Meta Ads + eventos",
    project: "FLUXO Core - Ciclo 01",
    client: "Cliente Exemplo",
    type: "Tracking",
    owner: "Marketing" as Owner,
    status: "Em producao" as DeliveryStatus,
    dueDate: "03 Jun",
    risk: "No prazo" as Risk,
    note: "Pixel, eventos e nomenclatura antes da primeira campanha.",
  },
  {
    id: "DEL-003",
    title: "Wireframe da landing page",
    project: "Projeto de Landing Page",
    client: "Instituto Vertical",
    type: "Pagina",
    owner: "Producao" as Owner,
    status: "Aguardando cliente" as DeliveryStatus,
    dueDate: "31 Mai",
    risk: "Aguardando cliente" as Risk,
    note: "Depende de assets, logos e prova social enviada pelo cliente.",
  },
  {
    id: "DEL-004",
    title: "Briefing de 10 criativos iniciais",
    project: "Arquitetura de aquisicao educacional",
    client: "Guto Ziani",
    type: "Criativos",
    owner: "Diogo" as Owner,
    status: "A fazer" as DeliveryStatus,
    dueDate: "04 Jun",
    risk: "No prazo" as Risk,
    note: "Separar angulos por autoridade, prova, mecanismo e transformacao.",
  },
  {
    id: "DEL-005",
    title: "Fluxo de follow-up pos-aplicacao",
    project: "FLUXO Scale - Pre-onboarding",
    client: "Instituto Vertical",
    type: "Automacao",
    owner: "IA" as Owner,
    status: "A fazer" as DeliveryStatus,
    dueDate: "06 Jun",
    risk: "No prazo" as Risk,
    note: "Sequencia simples para leads aprovados e nao aprovados.",
  },
  {
    id: "DEL-006",
    title: "Dashboard de decisao",
    project: "FLUXO Core - Ciclo 01",
    client: "Cliente Exemplo",
    type: "Relatorio",
    owner: "Marketing" as Owner,
    status: "A fazer" as DeliveryStatus,
    dueDate: "10 Jun",
    risk: "No prazo" as Risk,
    note: "CPL, CAC, etapa do funil, criativo vencedor e proximo teste.",
  },
];

export const contracts = [
  {
    id: "CON-001",
    client: "Cliente Exemplo",
    product: "FLUXO Core",
    mrr: 3500,
    totalContract: 10500,
    status: "Ativo",
    startDate: "29 Mai",
    renewalDate: "29 Ago",
    nextInvoice: "29 Jun",
  },
  {
    id: "CON-002",
    client: "Instituto Vertical",
    product: "FLUXO Scale",
    mrr: 4800,
    totalContract: 14400,
    status: "Pre-onboarding",
    startDate: "02 Jun",
    renewalDate: "02 Set",
    nextInvoice: "02 Jun",
  },
  {
    id: "CON-003",
    client: "Guto Ziani",
    product: "FLUXO Scale",
    mrr: 4800,
    totalContract: 14400,
    status: "Onboarding",
    startDate: "30 Mai",
    renewalDate: "30 Ago",
    nextInvoice: "30 Jun",
  },
];

export const receivables = [
  {
    id: "REV-001",
    description: "FLUXO Core - Cliente Exemplo - Mes 1",
    client: "Cliente Exemplo",
    type: "Mensalidade",
    value: 3500,
    dueDate: "29 Mai",
    status: "Recebido" as RevenueStatus,
  },
  {
    id: "REV-002",
    description: "Projeto de Landing Page - Instituto Vertical - Entrada",
    client: "Instituto Vertical",
    type: "Projeto",
    value: 2400,
    dueDate: "30 Mai",
    status: "Confirmado" as RevenueStatus,
  },
  {
    id: "REV-003",
    description: "FLUXO Scale - Instituto Vertical - Mes 1",
    client: "Instituto Vertical",
    type: "Mensalidade",
    value: 4800,
    dueDate: "02 Jun",
    status: "Previsto" as RevenueStatus,
  },
  {
    id: "REV-004",
    description: "FLUXO Scale - Guto Ziani - Mes 1",
    client: "Guto Ziani",
    type: "Mensalidade",
    value: 4800,
    dueDate: "30 Mai",
    status: "Confirmado" as RevenueStatus,
  },
  {
    id: "REV-005",
    description: "FLUXO Core - Cliente Exemplo - Mes 2",
    client: "Cliente Exemplo",
    type: "Mensalidade",
    value: 3500,
    dueDate: "29 Jun",
    status: "Previsto" as RevenueStatus,
  },
];

export const fmtCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);

export const operationTotals = {
  activeProjects: operationProjects.filter((project) => project.status !== "Concluido").length,
  averageProgress: Math.round(
    operationProjects.reduce((sum, project) => sum + project.progress, 0) / operationProjects.length,
  ),
  openDeliveries: deliveries.filter((delivery) => delivery.status !== "Entregue").length,
  waitingClient: deliveries.filter((delivery) => delivery.status === "Aguardando cliente").length,
  dueToday: deliveries.filter((delivery) => delivery.risk === "Hoje").length,
  mrr: contracts.reduce((sum, contract) => sum + contract.mrr, 0),
  expectedRevenue: receivables.reduce((sum, item) => sum + item.value, 0),
  receivedRevenue: receivables
    .filter((item) => item.status === "Recebido")
    .reduce((sum, item) => sum + item.value, 0),
  openRevenue: receivables
    .filter((item) => item.status !== "Recebido")
    .reduce((sum, item) => sum + item.value, 0),
};
