import {
  contracts as fallbackContracts,
  deliveries as fallbackDeliveries,
  fmtCurrency,
  operationProjects as fallbackProjects,
  operationTotals as fallbackTotals,
  receivables as fallbackReceivables,
} from "@/lib/operations";
import { getClientActivities, getProjectActivities } from "@/lib/activity-db";
import { getClientNotes, getProjectNotes } from "@/lib/notes-db";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type ProjectRow = {
  id: string;
  client_id: string | null;
  name: string;
  product: string | null;
  status: string;
  owner: string;
  progress: number;
  start_at: string | null;
  due_at: string | null;
  next_call_at: string | null;
  next_milestone: string | null;
  risk: string;
  scope: string[] | null;
  clients?: { name: string | null } | { name: string | null }[] | null;
};

type DeliveryRow = {
  id: string;
  project_id: string | null;
  client_id: string | null;
  title: string;
  type: string | null;
  owner: string;
  status: string;
  due_at: string | null;
  risk: string;
  note: string | null;
  clients?: { name: string | null } | { name: string | null }[] | null;
  projects?: { name: string | null } | { name: string | null }[] | null;
};

type ContractRow = {
  id: string;
  client_id: string | null;
  product: string;
  mrr: number;
  total_contract: number;
  status: string;
  start_at: string | null;
  renewal_at: string | null;
  next_invoice_at: string | null;
  clients?: { name: string | null } | { name: string | null }[] | null;
};

type ReceivableRow = {
  id: string;
  client_id: string | null;
  contract_id: string | null;
  description: string;
  type: string | null;
  value: number;
  due_at: string | null;
  status: string;
  clients?: { name: string | null } | { name: string | null }[] | null;
};

type ProcessRunRow = {
  id: string;
  process_id: string;
  title: string;
  linked_type: string | null;
  linked_id: string | null;
  linked_label: string | null;
  owner: string;
  status: string;
  due_at: string | null;
  next_step: string | null;
  notes: string | null;
};

function first<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(value: string | null) {
  if (!value) return "A definir";
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

function formatDateTime(value: string | null) {
  if (!value) return "A definir";
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapProjectStatus(status: string) {
  const map: Record<string, string> = {
    pre_onboarding: "Pre-onboarding",
    onboarding: "Onboarding",
    in_progress: "Em producao",
    waiting_client: "Aguardando cliente",
    active: "Ativo",
    done: "Concluido",
    archived: "Arquivado",
  };
  return map[status] ?? status;
}

function mapDeliveryStatus(status: string) {
  const map: Record<string, string> = {
    todo: "A fazer",
    in_progress: "Em producao",
    review: "Revisao",
    waiting_client: "Aguardando cliente",
    done: "Entregue",
    archived: "Arquivada",
  };
  return map[status] ?? status;
}

function mapRisk(risk: string) {
  const map: Record<string, string> = {
    today: "Hoje",
    on_track: "No prazo",
    waiting_client: "Aguardando cliente",
    late: "Atrasado",
  };
  return map[risk] ?? risk;
}

function mapRevenueStatus(status: string) {
  const map: Record<string, string> = {
    planned: "Previsto",
    confirmed: "Confirmado",
    received: "Recebido",
    overdue: "Atrasado",
    canceled: "Cancelado",
  };
  return map[status] ?? status;
}

function mapContractStatus(status: string) {
  const map: Record<string, string> = {
    active: "Ativo",
    pre_onboarding: "Pre-onboarding",
    onboarding: "Onboarding",
    paused: "Pausado",
    canceled: "Cancelado",
  };
  return map[status] ?? status;
}

function mapClientStatus(status: string) {
  const map: Record<string, string> = {
    active: "Ativo",
    onboarding: "Onboarding",
    paused: "Pausado",
    churned: "Encerrado",
  };
  return map[status] ?? status;
}

function unmapProjectStatus(status: string) {
  const map: Record<string, string> = {
    "Pre-onboarding": "pre_onboarding",
    Onboarding: "onboarding",
    "Em producao": "in_progress",
    "Aguardando cliente": "waiting_client",
    Ativo: "active",
    Concluido: "done",
  };
  return map[status] ?? "pre_onboarding";
}

function unmapDeliveryStatus(status: string) {
  const map: Record<string, string> = {
    "A fazer": "todo",
    "Em producao": "in_progress",
    Revisao: "review",
    "Aguardando cliente": "waiting_client",
    Entregue: "done",
  };
  return map[status] ?? "todo";
}

function unmapRisk(risk: string) {
  const map: Record<string, string> = {
    Hoje: "today",
    "No prazo": "on_track",
    "Aguardando cliente": "waiting_client",
    Atrasado: "late",
  };
  return map[risk] ?? "on_track";
}

function unmapRevenueStatus(status: string) {
  const map: Record<string, string> = {
    Previsto: "planned",
    Confirmado: "confirmed",
    Recebido: "received",
    Atrasado: "overdue",
  };
  return map[status] ?? "planned";
}

function unmapContractStatus(status: string) {
  const map: Record<string, string> = {
    Ativo: "active",
    "Pre-onboarding": "pre_onboarding",
    Onboarding: "onboarding",
  };
  return map[status] ?? "active";
}

function enrichFallbackProjects() {
  return fallbackProjects.map((project) => ({
    ...project,
    clientId: null,
    rawStatus: unmapProjectStatus(project.status),
    startAt: "",
    dueAt: "",
    nextCallAt: "",
    rawRisk: unmapRisk(project.risk),
  }));
}

function enrichFallbackDeliveries() {
  return fallbackDeliveries.map((delivery) => ({
    ...delivery,
    projectId: null,
    clientId: null,
    rawStatus: unmapDeliveryStatus(delivery.status),
    dueAt: "",
    rawRisk: unmapRisk(delivery.risk),
  }));
}

function enrichFallbackContracts() {
  return fallbackContracts.map((contract) => ({
    ...contract,
    clientId: null,
    rawStatus: unmapContractStatus(contract.status),
    startAt: "",
    renewalAt: "",
    nextInvoiceAt: "",
  }));
}

function enrichFallbackReceivables() {
  return fallbackReceivables.map((item) => ({
    ...item,
    clientId: null,
    contractId: null,
    dueAt: "",
    rawStatus: unmapRevenueStatus(item.status),
  }));
}

type ProjectView = {
  status: string;
  progress: number;
};

type DeliveryView = {
  status: string;
  risk: string;
};

type ContractView = {
  mrr: number;
  status: string;
};

type ReceivableView = {
  value: number;
  status: string;
};

function calculateTotals({
  projects,
  deliveries,
  contracts,
  receivables,
}: {
  projects: ProjectView[];
  deliveries: DeliveryView[];
  contracts: ContractView[];
  receivables: ReceivableView[];
}) {
  return {
    activeProjects: projects.filter((project) => project.status !== "Concluido" && project.status !== "Arquivado").length,
    averageProgress: projects.length
      ? Math.round(projects.reduce((sum, project) => sum + project.progress, 0) / projects.length)
      : 0,
    openDeliveries: deliveries.filter((delivery) => delivery.status !== "Entregue" && delivery.status !== "Arquivada").length,
    waitingClient: deliveries.filter((delivery) => delivery.status === "Aguardando cliente").length,
    dueToday: deliveries.filter((delivery) => delivery.risk === "Hoje").length,
    mrr: contracts.reduce((sum, contract) => sum + (contract.status === "Cancelado" ? 0 : contract.mrr), 0),
    expectedRevenue: receivables.reduce((sum, item) => sum + (item.status === "Cancelado" ? 0 : item.value), 0),
    receivedRevenue: receivables
      .filter((item) => item.status === "Recebido")
      .reduce((sum, item) => sum + item.value, 0),
    openRevenue: receivables
      .filter((item) => item.status !== "Recebido" && item.status !== "Cancelado")
      .reduce((sum, item) => sum + item.value, 0),
  };
}

export async function getOperationsData() {
  if (!hasSupabaseAdminConfig()) {
    const fallbackProjectViews = enrichFallbackProjects();
    const fallbackDeliveryViews = enrichFallbackDeliveries();
    const fallbackContractViews = enrichFallbackContracts();
    const fallbackReceivableViews = enrichFallbackReceivables();

    return {
      projects: fallbackProjectViews,
      deliveries: fallbackDeliveryViews,
      contracts: fallbackContractViews,
      receivables: fallbackReceivableViews,
      totals: fallbackTotals,
      source: "fallback" as const,
    };
  }

  const supabase = createSupabaseAdminClient();
  const [projectsRes, deliveriesRes, contractsRes, receivablesRes] = await Promise.all([
    supabase
      .from("projects")
      .select("id,client_id,name,product,status,owner,progress,start_at,due_at,next_call_at,next_milestone,risk,scope,clients(name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("deliveries")
      .select("id,project_id,client_id,title,type,owner,status,due_at,risk,note,clients(name),projects(name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("contracts")
      .select("id,client_id,product,mrr,total_contract,status,start_at,renewal_at,next_invoice_at,clients(name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("receivables")
      .select("id,client_id,contract_id,description,type,value,due_at,status,clients(name)")
      .order("created_at", { ascending: false }),
  ]);

  if (projectsRes.error || deliveriesRes.error || contractsRes.error || receivablesRes.error) {
    const fallbackProjectViews = enrichFallbackProjects();
    const fallbackDeliveryViews = enrichFallbackDeliveries();
    const fallbackContractViews = enrichFallbackContracts();
    const fallbackReceivableViews = enrichFallbackReceivables();

    return {
      projects: fallbackProjectViews,
      deliveries: fallbackDeliveryViews,
      contracts: fallbackContractViews,
      receivables: fallbackReceivableViews,
      totals: fallbackTotals,
      source: "fallback" as const,
    };
  }

  const projects = ((projectsRes.data ?? []) as unknown as ProjectRow[]).map((project) => ({
    id: project.id,
    clientId: project.client_id,
    client: first(project.clients)?.name ?? "Cliente sem nome",
    name: project.name,
    product: project.product ?? "Projeto",
    rawStatus: project.status,
    status: mapProjectStatus(project.status),
    owner: project.owner,
    progress: project.progress,
    startAt: project.start_at ?? "",
    dueAt: project.due_at ?? "",
    nextCallAt: project.next_call_at ?? "",
    startDate: formatDate(project.start_at),
    dueDate: formatDate(project.due_at),
    nextCall: project.next_call_at
      ? new Date(project.next_call_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
      : "A definir",
    nextMilestone: project.next_milestone ?? "Definir proximo marco.",
    scope: project.scope ?? [],
    rawRisk: project.risk,
    risk: mapRisk(project.risk),
  }));

  const deliveries = ((deliveriesRes.data ?? []) as unknown as DeliveryRow[]).map((delivery) => ({
    id: delivery.id,
    projectId: delivery.project_id,
    clientId: delivery.client_id,
    title: delivery.title,
    project: first(delivery.projects)?.name ?? "Projeto nao vinculado",
    client: first(delivery.clients)?.name ?? "Cliente sem nome",
    type: delivery.type ?? "Entrega",
    owner: delivery.owner,
    rawStatus: delivery.status,
    status: mapDeliveryStatus(delivery.status),
    dueAt: delivery.due_at ?? "",
    dueDate: formatDate(delivery.due_at),
    rawRisk: delivery.risk,
    risk: mapRisk(delivery.risk),
    note: delivery.note ?? "",
  }));

  const contracts = ((contractsRes.data ?? []) as unknown as ContractRow[]).map((contract) => ({
    id: contract.id,
    clientId: contract.client_id,
    client: first(contract.clients)?.name ?? "Cliente sem nome",
    product: contract.product,
    mrr: Number(contract.mrr ?? 0),
    totalContract: Number(contract.total_contract ?? 0),
    rawStatus: contract.status,
    status: mapContractStatus(contract.status),
    startAt: contract.start_at ?? "",
    renewalAt: contract.renewal_at ?? "",
    nextInvoiceAt: contract.next_invoice_at ?? "",
    startDate: formatDate(contract.start_at),
    renewalDate: formatDate(contract.renewal_at),
    nextInvoice: formatDate(contract.next_invoice_at),
  }));

  const receivables = ((receivablesRes.data ?? []) as unknown as ReceivableRow[]).map((item) => ({
    id: item.id,
    clientId: item.client_id,
    contractId: item.contract_id,
    description: item.description,
    client: first(item.clients)?.name ?? "Cliente sem nome",
    type: item.type ?? "Receita",
    value: Number(item.value ?? 0),
    dueAt: item.due_at ?? "",
    dueDate: formatDate(item.due_at),
    rawStatus: item.status,
    status: mapRevenueStatus(item.status),
  }));

  const projectViews = projects;
  const deliveryViews = deliveries;
  const contractViews = contracts;
  const receivableViews = receivables;

  return {
    projects: projectViews,
    deliveries: deliveryViews,
    contracts: contractViews,
    receivables: receivableViews,
    totals: calculateTotals({
      projects: projectViews,
      deliveries: deliveryViews,
      contracts: contractViews,
      receivables: receivableViews,
    }),
    source: projects.length || deliveries.length || contracts.length || receivables.length
      ? ("supabase" as const)
      : ("fallback" as const),
  };
}

export async function getOperationFormOptions() {
  if (!hasSupabaseAdminConfig()) {
    return {
      clients: [],
      projects: [],
      contracts: [],
      source: "fallback" as const,
    };
  }

  const supabase = createSupabaseAdminClient();
  const [clientsRes, projectsRes, contractsRes] = await Promise.all([
    supabase.from("clients").select("id,name,product,status").order("created_at", { ascending: false }),
    supabase.from("projects").select("id,name,client_id,clients(name)").order("created_at", { ascending: false }),
    supabase.from("contracts").select("id,product,client_id,clients(name)").order("created_at", { ascending: false }),
  ]);

  if (clientsRes.error || projectsRes.error || contractsRes.error) {
    return {
      clients: [],
      projects: [],
      contracts: [],
      source: "fallback" as const,
    };
  }

  return {
    clients: (clientsRes.data ?? []).map((client) => ({
      id: client.id,
      name: client.name,
      product: client.product ?? "",
      status: client.status,
    })),
    projects: ((projectsRes.data ?? []) as unknown as {
      id: string;
      name: string;
      client_id: string | null;
      clients?: { name: string | null } | { name: string | null }[] | null;
    }[]).map((project) => ({
      id: project.id,
      clientId: project.client_id,
      name: project.name,
      client: first(project.clients)?.name ?? "Cliente sem nome",
    })),
    contracts: ((contractsRes.data ?? []) as unknown as {
      id: string;
      product: string;
      client_id: string | null;
      clients?: { name: string | null } | { name: string | null }[] | null;
    }[]).map((contract) => ({
      id: contract.id,
      clientId: contract.client_id,
      label: `${first(contract.clients)?.name ?? "Cliente"} / ${contract.product}`,
    })),
    source: "supabase" as const,
  };
}

export async function getClientsList() {
  if (!hasSupabaseAdminConfig()) return [];

  const operations = await getOperationsData();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id,name,product,status,owner,notes,created_at")
    .order("created_at", { ascending: false });

  if (error) return [];

  return (data ?? []).map((client) => {
    const projects = operations.projects.filter((project) => project.clientId === client.id);
    const deliveries = operations.deliveries.filter((delivery) => delivery.clientId === client.id);
    const contracts = operations.contracts.filter((contract) => contract.clientId === client.id);
    const receivables = operations.receivables.filter((item) => item.clientId === client.id);

    return {
      id: client.id,
      name: client.name,
      product: client.product ?? "Sem produto",
      status: mapClientStatus(client.status),
      rawStatus: client.status,
      owner: client.owner,
      notes: client.notes ?? "",
      createdAt: formatDateTime(client.created_at),
      projectsCount: projects.length,
      openDeliveries: deliveries.filter((delivery) => delivery.status !== "Entregue" && delivery.status !== "Arquivada").length,
      mrr: contracts.reduce((sum, contract) => sum + (contract.status === "Cancelado" ? 0 : contract.mrr), 0),
      openRevenue: receivables.filter((item) => item.status !== "Recebido" && item.status !== "Cancelado").reduce((sum, item) => sum + item.value, 0),
    };
  });
}

function mapProcessRun(run: ProcessRunRow) {
  return {
    id: run.id,
    processId: run.process_id,
    title: run.title,
    linkedType: run.linked_type ?? "sem vinculo",
    linkedId: run.linked_id,
    linkedLabel: run.linked_label ?? "Sem vinculo",
    owner: run.owner,
    status: run.status,
    dueDate: formatDateTime(run.due_at),
    nextStep: run.next_step ?? "Definir proximo passo.",
    notes: run.notes ?? "",
  };
}

export async function getClientDetail(clientId: string) {
  if (!hasSupabaseAdminConfig()) return null;

  const supabase = createSupabaseAdminClient();
  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id,name,product,status,owner,notes,created_at")
    .eq("id", clientId)
    .maybeSingle();

  if (clientError || !client) return null;

  const [operations, processRunsRes, activities] = await Promise.all([
    getOperationsData(),
    supabase
      .from("process_runs")
      .select("id,process_id,title,linked_type,linked_id,linked_label,owner,status,due_at,next_step,notes")
      .or(`linked_id.eq.${clientId},linked_label.ilike.%${client.name}%`)
      .order("created_at", { ascending: false }),
    getClientActivities(clientId),
  ]);
  const notes = await getClientNotes(clientId);

  const projects = operations.projects.filter((project) => project.clientId === clientId);
  const deliveries = operations.deliveries.filter((delivery) => delivery.clientId === clientId);
  const contracts = operations.contracts.filter((contract) => contract.clientId === clientId);
  const receivables = operations.receivables.filter((item) => item.clientId === clientId);

  return {
    client: {
      id: client.id,
      name: client.name,
      product: client.product ?? "Sem produto",
      status: mapClientStatus(client.status),
      rawStatus: client.status,
      owner: client.owner,
      notes: client.notes ?? "",
      createdAt: formatDateTime(client.created_at),
    },
    projects,
    deliveries,
    contracts,
    receivables,
    processRuns: ((processRunsRes.data ?? []) as ProcessRunRow[]).map(mapProcessRun),
    activities,
    notes,
    totals: {
      mrr: contracts.reduce((sum, contract) => sum + (contract.status === "Cancelado" ? 0 : contract.mrr), 0),
      openDeliveries: deliveries.filter((delivery) => delivery.status !== "Entregue" && delivery.status !== "Arquivada").length,
      openRevenue: receivables.filter((item) => item.status !== "Recebido" && item.status !== "Cancelado").reduce((sum, item) => sum + item.value, 0),
      receivedRevenue: receivables.filter((item) => item.status === "Recebido").reduce((sum, item) => sum + item.value, 0),
    },
  };
}

export async function getProjectDetail(projectId: string) {
  if (!hasSupabaseAdminConfig()) return null;

  const supabase = createSupabaseAdminClient();
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id,client_id,name,product,status,owner,progress,start_at,due_at,next_call_at,next_milestone,risk,scope,clients(name)")
    .eq("id", projectId)
    .maybeSingle();

  if (projectError || !project) return null;

  const projectRow = project as unknown as ProjectRow;
  const clientId = projectRow.client_id;
  const clientName = first(projectRow.clients)?.name ?? "Cliente sem nome";

  const [operations, processRunsRes, activities] = await Promise.all([
    getOperationsData(),
    supabase
      .from("process_runs")
      .select("id,process_id,title,linked_type,linked_id,linked_label,owner,status,due_at,next_step,notes")
      .or(`linked_id.eq.${projectId},linked_label.ilike.%${projectRow.name}%`)
      .order("created_at", { ascending: false }),
    getProjectActivities(projectId),
  ]);
  const notes = await getProjectNotes(projectId);

  const currentProject = {
    id: projectRow.id,
    clientId,
    client: clientName,
    name: projectRow.name,
    product: projectRow.product ?? "Projeto",
    rawStatus: projectRow.status,
    status: mapProjectStatus(projectRow.status),
    owner: projectRow.owner,
    progress: projectRow.progress,
    startAt: projectRow.start_at ?? "",
    dueAt: projectRow.due_at ?? "",
    nextCallAt: projectRow.next_call_at ?? "",
    startDate: formatDate(projectRow.start_at),
    dueDate: formatDate(projectRow.due_at),
    nextCall: projectRow.next_call_at
      ? new Date(projectRow.next_call_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
      : "A definir",
    nextMilestone: projectRow.next_milestone ?? "Definir proximo marco.",
    scope: projectRow.scope ?? [],
    rawRisk: projectRow.risk,
    risk: mapRisk(projectRow.risk),
  };

  const deliveries = operations.deliveries.filter((delivery) => delivery.projectId === projectId);
  const contracts = clientId ? operations.contracts.filter((contract) => contract.clientId === clientId) : [];
  const receivables = clientId ? operations.receivables.filter((item) => item.clientId === clientId) : [];

  return {
    project: currentProject,
    deliveries,
    contracts,
    receivables,
    processRuns: ((processRunsRes.data ?? []) as ProcessRunRow[]).map(mapProcessRun),
    activities,
    notes,
    totals: {
      openDeliveries: deliveries.filter((delivery) => delivery.status !== "Entregue" && delivery.status !== "Arquivada").length,
      doneDeliveries: deliveries.filter((delivery) => delivery.status === "Entregue").length,
      openRevenue: receivables.filter((item) => item.status !== "Recebido" && item.status !== "Cancelado").reduce((sum, item) => sum + item.value, 0),
    },
  };
}

export { fmtCurrency };
