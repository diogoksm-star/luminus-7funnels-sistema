export type ProcessArea = "Comercial" | "Onboarding" | "Operacao" | "Conteudo" | "Financeiro";

export type ProcessStatus = "Ativo" | "Em revisao" | "Rascunho";

export type ProcessPriority = "Alta" | "Media" | "Baixa";

export const processAreas: ProcessArea[] = [
  "Comercial",
  "Onboarding",
  "Operacao",
  "Conteudo",
  "Financeiro",
];

export const processRecords = [
  {
    id: "sop-fit",
    title: "Triagem de aplicacao",
    area: "Comercial" as ProcessArea,
    status: "Ativo" as ProcessStatus,
    priority: "Alta" as ProcessPriority,
    owner: "Diogo",
    cadence: "Toda aplicacao recebida",
    source: "/documentos/aplicacao-luminus",
    output: "Lead aprovado, recusado ou movido para diagnostico.",
    checklist: [
      "Ler faturamento, ticket, oferta e capacidade de investimento.",
      "Identificar gargalo principal: canal, pagina, tracking, oferta ou handoff.",
      "Atribuir score de fit e produto recomendado.",
      "Registrar proximo passo no CRM.",
      "Enviar convite ou motivo de recusa.",
    ],
  },
  {
    id: "sop-diagnostico",
    title: "Diagnostico comercial",
    area: "Comercial" as ProcessArea,
    status: "Ativo" as ProcessStatus,
    priority: "Alta" as ProcessPriority,
    owner: "Diogo",
    cadence: "Antes de toda proposta",
    source: "/documentos/roteiro-diagnostico",
    output: "Leitura da operacao + recomendacao de plano/projeto.",
    checklist: [
      "Abrir contexto da aplicacao e confirmar objetivo de 6 meses.",
      "Mapear oferta, canal, pagina, tracking e processo comercial.",
      "Nomear o gargalo principal com evidencia.",
      "Recomendar FLUXO Essencial, Core, Scale ou projeto pontual.",
      "Definir se proposta sera enviada em ate 7 dias.",
    ],
  },
  {
    id: "sop-proposta",
    title: "Proposta e fechamento",
    area: "Comercial" as ProcessArea,
    status: "Ativo" as ProcessStatus,
    priority: "Alta" as ProcessPriority,
    owner: "Diogo",
    cadence: "Depois do diagnostico aprovado",
    source: "/documentos/proposta-padrao",
    output: "Contrato assinado, pagamento confirmado e onboarding criado.",
    checklist: [
      "Transformar diagnostico em escopo claro.",
      "Separar recorrente de projeto de implementacao.",
      "Enviar proposta com prazo, investimento e termos.",
      "Fazer follow-up com data definida.",
      "Confirmar pagamento e abrir onboarding.",
    ],
  },
  {
    id: "sop-onboarding-cliente",
    title: "Onboarding de cliente",
    area: "Onboarding" as ProcessArea,
    status: "Ativo" as ProcessStatus,
    priority: "Alta" as ProcessPriority,
    owner: "Diogo",
    cadence: "Primeiros 7 dias",
    source: "/documentos/manual-operacional",
    output: "Cliente pronto para primeiro ciclo de operacao.",
    checklist: [
      "Criar pasta do cliente e grupo de WhatsApp.",
      "Solicitar acessos, assets e materiais.",
      "Validar contrato, pagamento e escopo comprado.",
      "Configurar tracking, canais e ferramentas.",
      "Agendar kick-off e primeira call estrategica.",
    ],
  },
  {
    id: "sop-ciclo-fluxo",
    title: "Ciclo mensal FLUXO",
    area: "Operacao" as ProcessArea,
    status: "Ativo" as ProcessStatus,
    priority: "Alta" as ProcessPriority,
    owner: "Marketing",
    cadence: "Mensal",
    source: "/documentos/manual-operacional",
    output: "Plano, execucao, otimizacao, relatorio e proximo teste.",
    checklist: [
      "Semana 1: analisar dados e definir foco do ciclo.",
      "Semana 2: produzir criativos, paginas ou ajustes.",
      "Semana 3: executar, pausar, escalar e documentar aprendizados.",
      "Semana 4: fechar relatorio e definir proximo ciclo.",
      "Registrar decisoes no projeto e no dashboard.",
    ],
  },
  {
    id: "sop-conteudo",
    title: "Pipeline editorial",
    area: "Conteudo" as ProcessArea,
    status: "Ativo" as ProcessStatus,
    priority: "Media" as ProcessPriority,
    owner: "Diogo",
    cadence: "Semanal",
    source: "/documentos/instagram-operacional",
    output: "Post publicado com CTA para Aplicacao luminus.",
    checklist: [
      "Escolher pilar: Inside Look, Pattern Signal, Market Signal ou The Shift.",
      "Transformar tese em brief de visual e legenda.",
      "Enviar para design ou producao.",
      "Revisar clareza, tom e CTA.",
      "Publicar e registrar link/aprendizado.",
    ],
  },
  {
    id: "sop-financeiro",
    title: "Recebiveis e renovacao",
    area: "Financeiro" as ProcessArea,
    status: "Em revisao" as ProcessStatus,
    priority: "Media" as ProcessPriority,
    owner: "Diogo",
    cadence: "Semanal",
    source: "/financeiro",
    output: "Faturas acompanhadas, atrasos visiveis e renovacoes previstas.",
    checklist: [
      "Conferir recebiveis do ciclo.",
      "Marcar status: previsto, confirmado, recebido ou atrasado.",
      "Checar proximas renovacoes de contrato.",
      "Subir risco de inadimplencia para o dashboard.",
      "Atualizar MRR operacional.",
    ],
  },
];

export const processEvents = [
  {
    id: "evt-001",
    when: "Diario",
    title: "Async operacional",
    owner: "Todos",
    area: "Operacao",
    detail: "Bloqueios, entregas, aprovacoes e riscos antes de virarem problema.",
  },
  {
    id: "evt-002",
    when: "Segunda",
    title: "Direcionamento semanal",
    owner: "Diogo",
    area: "Operacao",
    detail: "Prioridades, campanhas, criativos, paginas e pendencias por cliente.",
  },
  {
    id: "evt-003",
    when: "Quarta",
    title: "Conteudo e autoridade",
    owner: "Diogo",
    area: "Conteudo",
    detail: "Briefs, revisao de posts e pauta de YouTube.",
  },
  {
    id: "evt-004",
    when: "Sexta",
    title: "Revisao e fechamento",
    owner: "Diogo",
    area: "Operacao",
    detail: "O que entregou, o que travou e o que entra no proximo ciclo.",
  },
  {
    id: "evt-005",
    when: "Dia 1-2",
    title: "Planejamento mensal",
    owner: "Marketing",
    area: "Operacao",
    detail: "Plano de testes, calendario de entregas e metas por cliente.",
  },
  {
    id: "evt-006",
    when: "Dia 15",
    title: "Checkpoint mensal",
    owner: "Diogo",
    area: "Operacao",
    detail: "Validar rota, cortar desperdicio e ajustar o foco do mes.",
  },
];

export const processIntegrations = [
  {
    name: "Calendly",
    status: "Planejado",
    use: "Criar links de diagnostico, kick-off e calls estrategicas.",
    owner: "Diogo",
  },
  {
    name: "Google Calendar",
    status: "Planejado",
    use: "Sincronizar diagnosticos, calls, vencimentos e check-ins.",
    owner: "Diogo",
  },
  {
    name: "Asaas",
    status: "Planejado",
    use: "Atualizar status de recebiveis e proxima fatura.",
    owner: "Financeiro",
  },
  {
    name: "WhatsApp",
    status: "Planejado",
    use: "Disparar mensagens de aprovacao, onboarding e lembretes.",
    owner: "IA",
  },
  {
    name: "Reportei / Looker",
    status: "Planejado",
    use: "Puxar indicadores para ciclo mensal e relatorios.",
    owner: "Marketing",
  },
];

export const processExecutions = [
  {
    id: "run-001",
    processId: "sop-fit",
    title: "Triagem - Marina Costa",
    linkedTo: "Mentoria Alpha",
    type: "Lead",
    owner: "Diogo",
    status: "Em andamento",
    dueDate: "Hoje",
    startedAt: "29 Mai",
    nextStep: "Decidir se libera diagnostico.",
    notes: "Score alto, gargalo claro em pagina/formulario e capacidade minima validada.",
  },
  {
    id: "run-002",
    processId: "sop-diagnostico",
    title: "Diagnostico - Rafael Lima",
    linkedTo: "Financas para Autoridade Pratica",
    type: "Lead",
    owner: "Diogo",
    status: "Agendado",
    dueDate: "29 Mai",
    startedAt: "29 Mai",
    nextStep: "Preparar leitura de tracking e funil por etapa.",
    notes: "Foco em dados inconsistentes e recomendacao Core + Tracking.",
  },
  {
    id: "run-003",
    processId: "sop-onboarding-cliente",
    title: "Onboarding - Cliente Exemplo",
    linkedTo: "Cliente Exemplo",
    type: "Cliente",
    owner: "Diogo",
    status: "Em andamento",
    dueDate: "03 Jun",
    startedAt: "29 Mai",
    nextStep: "Validar tracking e primeira leva de criativos.",
    notes: "Pasta criada, grupo ativo e acessos principais solicitados.",
  },
  {
    id: "run-004",
    processId: "sop-ciclo-fluxo",
    title: "Ciclo 01 - Cliente Exemplo",
    linkedTo: "FLUXO Core - Ciclo 01",
    type: "Projeto",
    owner: "Marketing",
    status: "Em andamento",
    dueDate: "12 Jun",
    startedAt: "29 Mai",
    nextStep: "Semana 1: fechar analise e plano de testes.",
    notes: "Primeiro ciclo deve virar modelo para operacoes Core.",
  },
  {
    id: "run-005",
    processId: "sop-conteudo",
    title: "Post - O criativo nao e o problema",
    linkedTo: "Conteudo Instagram",
    type: "Conteudo",
    owner: "Diogo",
    status: "Revisao",
    dueDate: "Sexta",
    startedAt: "29 Mai",
    nextStep: "Revisar CTA e enviar para design.",
    notes: "Usar pilar The Shift e linkar para Aplicacao luminus.",
  },
];

export const processHistory = [
  {
    id: "hist-001",
    processId: "sop-fit",
    date: "29 Mai",
    author: "Diogo",
    entry: "Checklist de triagem atualizado para separar gargalo de follow-up do escopo principal.",
  },
  {
    id: "hist-002",
    processId: "sop-onboarding-cliente",
    date: "29 Mai",
    author: "Sistema",
    entry: "Execucao criada a partir de cliente ativo em onboarding.",
  },
  {
    id: "hist-003",
    processId: "sop-ciclo-fluxo",
    date: "28 Mai",
    author: "Marketing",
    entry: "Cadencia mensal consolidada em semanas 1 a 4.",
  },
  {
    id: "hist-004",
    processId: "sop-conteudo",
    date: "28 Mai",
    author: "Diogo",
    entry: "Pipeline editorial conectado aos posts prontos e ao CTA de aplicacao.",
  },
];

export function getProcess(processId: string) {
  return processRecords.find((process) => process.id === processId);
}

export function getProcessExecutions(processId: string) {
  return processExecutions.filter((execution) => execution.processId === processId);
}

export function getProcessHistory(processId: string) {
  return processHistory.filter((entry) => entry.processId === processId);
}

export const processTotals = {
  active: processRecords.filter((process) => process.status === "Ativo").length,
  review: processRecords.filter((process) => process.status === "Em revisao").length,
  highPriority: processRecords.filter((process) => process.priority === "Alta").length,
  checklistItems: processRecords.reduce((sum, process) => sum + process.checklist.length, 0),
  executions: processExecutions.length,
};

