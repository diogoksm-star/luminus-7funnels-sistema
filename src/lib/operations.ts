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

export type Owner = "Diogo" | "Rafa" | "Marketing" | "IA" | "Producao";

export type Risk = "Hoje" | "No prazo" | "Aguardando cliente" | "Atrasado";

export type RevenueStatus = "Previsto" | "Confirmado" | "Recebido" | "Atrasado";

export type ServiceModule =
  | "Mídia & Tráfego"
  | "Criativos & Copy"
  | "Landing Pages & Dev"
  | "Tracking & Atribuição"
  | "Automação & CRM"
  | "Infoproduto & L.U.M.E."
  | "BI & Relatórios";

export const operationProjects = [
  {
    id: "OP-001",
    client: "Operação Interna",
    name: "Engenharia de Aquisição & Performance",
    product: "Retainer de Operação",
    status: "Ativo" as ProjectStatus,
    owner: "Diogo" as Owner,
    progress: 75,
    startDate: "28 Out",
    dueDate: "04 Nov",
    nextCall: "31 Out",
    nextMilestone: "Entrega do Hub Operacional com Kanban 5W2H.",
    scope: ["Tráfego Multicanal", "Fábrica de Criativos", "Tracking CAPI", "Automação CRM"],
    risk: "Hoje" as Risk,
  },
  {
    id: "OP-002",
    client: "Operação Interna",
    name: "Frente de Criativos & Direct Response",
    product: "Sprint de Produção",
    status: "Em producao" as ProjectStatus,
    owner: "Rafa" as Owner,
    progress: 50,
    startDate: "28 Out",
    dueDate: "02 Nov",
    nextCall: "01 Nov",
    nextMilestone: "Validação de ângulos e hooks para novos lotes.",
    scope: ["Estáticos & Carrosséis", "Vídeos curtos", "Roteiros VSL", "Biblioteca de Swipe"],
    risk: "No prazo" as Risk,
  },
];

export const deliveries = [
  {
    id: "DEL-001",
    title: "Implementação da Matriz 5W2H e Kanban Híbrido",
    project: "Engenharia de Aquisição & Performance",
    client: "Operação Interna",
    type: "Engenharia",
    owner: "Rafa" as Owner,
    status: "Em producao" as DeliveryStatus,
    dueDate: "Hoje",
    risk: "Hoje" as Risk,
    note: "WHAT: Hub unificado com visão Trello e Matriz 5W2H.\nWHY: Alinhar velocidade visual com rigor técnico.\nWHERE: luminus/sistema.\nWHEN: 28/10/2026.\nWHO: Rafa + Diogo.\nHOW: Next.js 16 + React 19 + Tailwind v4.\nHOW MUCH: Sprint Semana 44.",
  },
  {
    id: "DEL-002",
    title: "Fábrica de Criativos: Lote de 10 Peças (5 Estáticos + 5 Carrosséis)",
    project: "Frente de Criativos & Direct Response",
    client: "Operação Interna",
    type: "Criativos",
    owner: "Diogo" as Owner,
    status: "A fazer" as DeliveryStatus,
    dueDate: "30 Out",
    risk: "No prazo" as Risk,
    note: "WHAT: 5 estáticos de quebra de objeção + 5 carrosséis didáticos.\nWHY: Alimentar esteira de testes sem fadiga de criativo.\nWHERE: Meta Ads.\nWHEN: 30/10/2026.\nWHO: Diogo.\nHOW: Formato Feed 1080x1350 + Stories 1080x1920.\nHOW MUCH: 10 peças / Sprint.",
  },
  {
    id: "DEL-003",
    title: "Auditoria e Blindagem de Tracking (Meta CAPI Server-Side + UTMs)",
    project: "Engenharia de Aquisição & Performance",
    client: "Operação Interna",
    type: "Tracking",
    owner: "Rafa" as Owner,
    status: "A fazer" as DeliveryStatus,
    dueDate: "31 Out",
    risk: "No prazo" as Risk,
    note: "WHAT: Validação de disparos server-side via CAPI e padronização de UTMs.\nWHY: Eliminar dados cegos no algoritmo de anúncios.\nWHERE: Meta Events Manager + Server.\nWHEN: 31/10/2026.\nWHO: Rafa.\nHOW: Verificação de deduplicação pixel vs CAPI score > 8.0.\nHOW MUCH: 4 horas de auditoria.",
  },
  {
    id: "DEL-004",
    title: "Arquitetura de Conversão: Landing Page Mobile-First < 1.5s",
    project: "Engenharia de Aquisição & Performance",
    client: "Operação Interna",
    type: "Pagina",
    owner: "Diogo" as Owner,
    status: "Revisao" as DeliveryStatus,
    dueDate: "01 Nov",
    risk: "No prazo" as Risk,
    note: "WHAT: Página otimizada mobile-first com carregamento instantâneo.\nWHY: Aumentar taxa de conexão anúncio -> clique -> formulário.\nWHERE: Netlify Drop / Vercel.\nWHEN: 01/11/2026.\nWHO: Diogo.\nHOW: Lighthouse score > 90, compressão WebP, copy direto ao ponto.\nHOW MUCH: 1 LP pronta.",
  },
];

export const contracts = [
  {
    id: "CON-001",
    client: "Operação Interna",
    product: "Retainer de Operação",
    mrr: 4000,
    totalContract: 12000,
    status: "Ativo",
    startDate: "01 Out",
    renewalDate: "01 Jan",
    nextInvoice: "01 Nov",
  },
];

export const receivables = [
  {
    id: "REV-001",
    description: "Retainer de Operação - Ciclo Atual",
    client: "Operação Interna",
    type: "Mensalidade",
    value: 4000,
    dueDate: "01 Nov",
    status: "Confirmado" as RevenueStatus,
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
    operationProjects.reduce((sum, project) => sum + project.progress, 0) / (operationProjects.length || 1),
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
