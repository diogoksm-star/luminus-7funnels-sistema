export type Stage =
  | "Prospecção"
  | "Aplicação"
  | "Call"
  | "Proposta"
  | "Negociação"
  | "Fechado";

export type Product =
  | "Retainer de Operação"
  | "Coprodução de Crescimento"
  | "Sprint de Implementação"
  | "Projeto";

export type Owner = "Diogo" | "Rafa" | "Marketing" | "IA" | "Produção";

export type DeliveryStatus =
  | "A fazer"
  | "Em produção"
  | "Aguardando cliente"
  | "Revisão"
  | "Entregue";

export const pipelineStages: Stage[] = [
  "Prospecção",
  "Aplicação",
  "Call",
  "Proposta",
  "Negociação",
  "Fechado",
];

export const contacts = [
  {
    id: "CT-001",
    name: "Lead Qualificado",
    business: "Operação Digital",
    instagram: "@negocio",
    status: "Lead ativo",
    source: "Inbound",
    estimatedRevenue: "R$50k-150k",
    niche: "Serviços / Especialista",
    recommendedProduct: "Retainer de Operação" as Product,
    lastInteraction: "Hoje",
  },
];

export const deals = [
  {
    id: "D-001",
    name: "Estruturação de Aquisição",
    contact: "Lead Qualificado",
    stage: "Aplicação" as Stage,
    value: 4000,
    owner: "Diogo" as Owner,
    confidence: 80,
    closeDate: "Semana Atual",
    product: "Retainer de Operação" as Product,
  },
];
