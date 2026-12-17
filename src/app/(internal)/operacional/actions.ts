"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logActivity } from "@/lib/activity-db";
import { processRecords } from "@/lib/process-workspace";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { deliveryStatus, deliveryRisk, deliveryDate } from "@/lib/delivery-input";

const revalidateOperationalPaths = () => {
  ["/operacional", "/projetos", "/entregas", "/financeiro"].forEach((path) => revalidatePath(path));
};

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function numberValue(formData: FormData, key: string) {
  const value = text(formData, key);
  if (!value) return 0;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

function dateValue(formData: FormData, key: string) {
  return text(formData, key);
}

function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

function checklistValue(formData: FormData) {
  return (text(formData, "checklist") ?? "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function redirectBack(formData: FormData, message: string, fallback: string) {
  const target = text(formData, "returnTo") ?? fallback;
  const separator = target.includes("?") ? "&" : "?";
  redirect(`${target}${separator}saved=${encodeURIComponent(message)}`);
}

async function projectClientId(projectId: string | null) {
  if (!projectId) return null;

  const supabase = createSupabaseAdminClient();
  const { data } = await supabase.from("projects").select("client_id").eq("id", projectId).maybeSingle();
  return data?.client_id ?? null;
}

async function revalidateClientProject(clientId: string | null, projectId: string | null) {
  revalidateOperationalPaths();
  if (clientId) revalidatePath(`/clientes/${clientId}`);
  if (projectId) revalidatePath(`/projetos/${projectId}`);
}

export async function createClient(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const { data: client, error } = await supabase.from("clients").insert({
    name: text(formData, "name"),
    product: text(formData, "product"),
    status: text(formData, "status") ?? "active",
    owner: text(formData, "owner") ?? "Diogo",
    notes: text(formData, "notes"),
  }).select("id,name").single();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "client_created",
    title: "Cliente criado",
    description: client?.name ?? text(formData, "name"),
    entityType: "client",
    entityId: client?.id,
    clientId: client?.id,
  });
  revalidateOperationalPaths();
  redirectBack(formData, "Cliente criado", "/projetos");
}

export async function updateClient(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Cliente sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: client, error } = await supabase
    .from("clients")
    .update({
      name: text(formData, "name"),
      product: text(formData, "product"),
      status: text(formData, "status"),
      owner: text(formData, "owner"),
      notes: text(formData, "notes"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("name,status")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "client_updated",
    title: "Cliente atualizado",
    description: `${client?.name ?? text(formData, "name")} / status ${client?.status ?? text(formData, "status")}`,
    entityType: "client",
    entityId: id,
    clientId: id,
  });
  revalidateOperationalPaths();
  revalidatePath(`/clientes/${id}`);
  redirectBack(formData, "Cliente salvo", `/clientes/${id}`);
}

export async function archiveClient(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Cliente sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: client, error } = await supabase
    .from("clients")
    .update({ status: "churned", updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("name")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "client_archived",
    title: "Cliente arquivado",
    description: client?.name ?? "Cliente",
    entityType: "client",
    entityId: id,
    clientId: id,
  });
  await revalidateClientProject(id, null);
  revalidatePath("/clientes");
  redirectBack(formData, "Cliente arquivado", `/clientes/${id}`);
}

export async function createClientNote(formData: FormData) {
  const clientId = text(formData, "clientId");
  const body = text(formData, "body");
  if (!clientId || !body) throw new Error("Nota sem cliente ou conteudo.");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("operation_notes").insert({
    client_id: clientId,
    author: text(formData, "author") ?? "Diogo",
    note_type: text(formData, "noteType") ?? "nota",
    body,
  });

  if (error) throw new Error(error.message);
  await logActivity({
    action: "client_note_created",
    title: "Nota adicionada",
    description: body.slice(0, 160),
    entityType: "operation_note",
    clientId,
  });
  revalidatePath(`/clientes/${clientId}`);
  redirectBack(formData, "Nota adicionada", `/clientes/${clientId}`);
}

export async function createProject(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const clientId = text(formData, "clientId");
  const scope = (text(formData, "scope") ?? "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const { data: project, error } = await supabase.from("projects").insert({
    client_id: clientId,
    name: text(formData, "name"),
    product: text(formData, "product"),
    status: text(formData, "status") ?? "pre_onboarding",
    owner: text(formData, "owner") ?? "Diogo",
    progress: numberValue(formData, "progress"),
    start_at: dateValue(formData, "startAt"),
    due_at: dateValue(formData, "dueAt"),
    next_milestone: text(formData, "nextMilestone"),
    risk: text(formData, "risk") ?? "on_track",
    scope,
  }).select("id,name").single();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "project_created",
    title: "Projeto criado",
    description: project?.name ?? text(formData, "name"),
    entityType: "project",
    entityId: project?.id,
    clientId,
    projectId: project?.id,
  });
  revalidateOperationalPaths();
  if (project?.id) revalidatePath(`/projetos/${project.id}`);
  if (clientId) revalidatePath(`/clientes/${clientId}`);
  redirectBack(formData, "Projeto criado", project?.id ? `/projetos/${project.id}` : "/projetos");
}

export async function updateProject(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Projeto sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: project, error } = await supabase
    .from("projects")
    .update({
      status: text(formData, "status"),
      owner: text(formData, "owner"),
      progress: numberValue(formData, "progress"),
      due_at: dateValue(formData, "dueAt"),
      next_milestone: text(formData, "nextMilestone"),
      risk: text(formData, "risk"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("client_id,name,status,progress")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "project_updated",
    title: "Projeto atualizado",
    description: `${project?.name ?? "Projeto"} / ${project?.progress ?? numberValue(formData, "progress")}%`,
    entityType: "project",
    entityId: id,
    clientId: project?.client_id ?? null,
    projectId: id,
  });
  revalidateOperationalPaths();
  revalidatePath(`/projetos/${id}`);
  redirectBack(formData, "Projeto salvo", `/projetos/${id}`);
}

export async function archiveProject(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Projeto sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: project, error } = await supabase
    .from("projects")
    .update({
      status: "archived",
      progress: 100,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("client_id,name")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "project_archived",
    title: "Projeto arquivado",
    description: project?.name ?? "Projeto",
    entityType: "project",
    entityId: id,
    clientId: project?.client_id ?? null,
    projectId: id,
  });
  await revalidateClientProject(project?.client_id ?? null, id);
  redirectBack(formData, "Projeto arquivado", `/projetos/${id}`);
}

export async function quickProjectStatus(formData: FormData) {
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!id || !status) throw new Error("Projeto sem id ou status.");

  const supabase = createSupabaseAdminClient();
  const patch = {
    status,
    risk: status === "done" ? "on_track" : text(formData, "risk"),
    progress: status === "done" ? 100 : numberValue(formData, "progress"),
    updated_at: new Date().toISOString(),
  };
  const { data: project, error } = await supabase
    .from("projects")
    .update(patch)
    .eq("id", id)
    .select("client_id,name,status,progress")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "project_quick_status",
    title: "Status do projeto atualizado",
    description: `${project?.name ?? "Projeto"} / ${project?.status ?? status}`,
    entityType: "project",
    entityId: id,
    clientId: project?.client_id ?? null,
    projectId: id,
  });
  await revalidateClientProject(project?.client_id ?? null, id);
  redirectBack(formData, "Projeto atualizado", "/operacional");
}

export async function createProjectNote(formData: FormData) {
  const projectId = text(formData, "projectId");
  const body = text(formData, "body");
  if (!projectId || !body) throw new Error("Nota sem projeto ou conteudo.");

  const clientId = await projectClientId(projectId);
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("operation_notes").insert({
    project_id: projectId,
    client_id: clientId,
    author: text(formData, "author") ?? "Diogo",
    note_type: text(formData, "noteType") ?? "nota",
    body,
  });

  if (error) throw new Error(error.message);
  await logActivity({
    action: "project_note_created",
    title: "Nota adicionada",
    description: body.slice(0, 160),
    entityType: "operation_note",
    clientId,
    projectId,
  });
  await revalidateClientProject(clientId, projectId);
  redirectBack(formData, "Nota adicionada", `/projetos/${projectId}`);
}

export async function createDelivery(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const projectId = text(formData, "projectId");
  const clientId = text(formData, "clientId") ?? await projectClientId(projectId);

  const { data: delivery, error } = await supabase.from("deliveries").insert({
    project_id: projectId,
    client_id: clientId,
    title: text(formData, "title"),
    type: text(formData, "type"),
    owner: text(formData, "owner") ?? "Diogo",
    status: text(formData, "status") ?? "todo",
    due_at: dateValue(formData, "dueAt"),
    risk: text(formData, "risk") ?? "on_track",
    note: text(formData, "note"),
  }).select("id,title").single();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "delivery_created",
    title: "Entrega criada",
    description: delivery?.title ?? text(formData, "title"),
    entityType: "delivery",
    entityId: delivery?.id,
    clientId,
    projectId,
  });
  revalidateOperationalPaths();
  if (projectId) revalidatePath(`/projetos/${projectId}`);
  if (clientId) revalidatePath(`/clientes/${clientId}`);
  redirectBack(formData, "Entrega criada", "/entregas");
}

export async function updateDelivery(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Entrega sem id.");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("deliveries")
    .update({
      owner: text(formData, "owner"),
      status: text(formData, "status"),
      due_at: dateValue(formData, "dueAt"),
      risk: text(formData, "risk"),
      note: text(formData, "note"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  const { data: delivery } = await supabase
    .from("deliveries")
    .select("project_id,client_id,title,status")
    .eq("id", id)
    .maybeSingle();

  await logActivity({
    action: "delivery_updated",
    title: "Entrega atualizada",
    description: `${delivery?.title ?? "Entrega"} / status ${delivery?.status ?? text(formData, "status")}`,
    entityType: "delivery",
    entityId: id,
    clientId: delivery?.client_id ?? null,
    projectId: delivery?.project_id ?? null,
  });
  revalidateOperationalPaths();
  if (delivery?.project_id) revalidatePath(`/projetos/${delivery.project_id}`);
  if (delivery?.client_id) revalidatePath(`/clientes/${delivery.client_id}`);
  redirectBack(formData, "Entrega salva", "/entregas");
}

export async function archiveDelivery(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Entrega sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: delivery, error } = await supabase
    .from("deliveries")
    .update({ status: "archived", updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("project_id,client_id,title")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "delivery_archived",
    title: "Entrega arquivada",
    description: delivery?.title ?? "Entrega",
    entityType: "delivery",
    entityId: id,
    clientId: delivery?.client_id ?? null,
    projectId: delivery?.project_id ?? null,
  });
  await revalidateClientProject(delivery?.client_id ?? null, delivery?.project_id ?? null);
  redirectBack(formData, "Entrega arquivada", "/entregas");
}

export async function quickDeliveryStatus(formData: FormData) {
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!id || !status) throw new Error("Entrega sem id ou status.");

  const supabase = createSupabaseAdminClient();
  const { data: delivery, error } = await supabase
    .from("deliveries")
    .update({
      status,
      risk: status === "done" ? "on_track" : text(formData, "risk"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("project_id,client_id,title,status")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "delivery_quick_status",
    title: "Status da entrega atualizado",
    description: `${delivery?.title ?? "Entrega"} / ${delivery?.status ?? status}`,
    entityType: "delivery",
    entityId: id,
    clientId: delivery?.client_id ?? null,
    projectId: delivery?.project_id ?? null,
  });
  await revalidateClientProject(delivery?.client_id ?? null, delivery?.project_id ?? null);
  redirectBack(formData, "Entrega atualizada", "/operacional");
}

export async function createContract(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const mrr = numberValue(formData, "mrr");
  const clientId = text(formData, "clientId");
  const { data: contract, error } = await supabase.from("contracts").insert({
    client_id: clientId,
    product: text(formData, "product"),
    mrr,
    total_contract: numberValue(formData, "totalContract") || mrr * 3,
    status: text(formData, "status") ?? "active",
    start_at: dateValue(formData, "startAt"),
    renewal_at: dateValue(formData, "renewalAt"),
    next_invoice_at: dateValue(formData, "nextInvoiceAt"),
  }).select("id,product").single();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "contract_created",
    title: "Contrato criado",
    description: `${contract?.product ?? text(formData, "product")} / MRR ${mrr}`,
    entityType: "contract",
    entityId: contract?.id,
    clientId,
  });
  revalidateOperationalPaths();
  if (clientId) revalidatePath(`/clientes/${clientId}`);
  redirectBack(formData, "Contrato criado", "/financeiro");
}

export async function updateContract(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Contrato sem id.");

  const supabase = createSupabaseAdminClient();
  const mrr = numberValue(formData, "mrr");
  const { data: contract, error } = await supabase
    .from("contracts")
    .update({
      product: text(formData, "product"),
      mrr,
      total_contract: numberValue(formData, "totalContract") || mrr * 3,
      status: text(formData, "status"),
      renewal_at: dateValue(formData, "renewalAt"),
      next_invoice_at: dateValue(formData, "nextInvoiceAt"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("client_id,product,status")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "contract_updated",
    title: "Contrato atualizado",
    description: `${contract?.product ?? text(formData, "product")} / status ${contract?.status ?? text(formData, "status")}`,
    entityType: "contract",
    entityId: id,
    clientId: contract?.client_id ?? null,
  });
  revalidateOperationalPaths();
  if (contract?.client_id) revalidatePath(`/clientes/${contract.client_id}`);
  redirectBack(formData, "Contrato salvo", "/financeiro");
}

export async function archiveContract(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Contrato sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: contract, error } = await supabase
    .from("contracts")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("client_id,product")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "contract_archived",
    title: "Contrato arquivado",
    description: contract?.product ?? "Contrato",
    entityType: "contract",
    entityId: id,
    clientId: contract?.client_id ?? null,
  });
  await revalidateClientProject(contract?.client_id ?? null, null);
  redirectBack(formData, "Contrato arquivado", "/financeiro");
}

export async function createReceivable(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const clientId = text(formData, "clientId");
  const { data: receivable, error } = await supabase.from("receivables").insert({
    client_id: clientId,
    contract_id: text(formData, "contractId"),
    description: text(formData, "description"),
    type: text(formData, "type"),
    value: numberValue(formData, "value"),
    due_at: dateValue(formData, "dueAt"),
    status: text(formData, "status") ?? "planned",
  }).select("id,description,value").single();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "receivable_created",
    title: "Recebivel criado",
    description: `${receivable?.description ?? text(formData, "description")} / ${receivable?.value ?? numberValue(formData, "value")}`,
    entityType: "receivable",
    entityId: receivable?.id,
    clientId,
  });
  revalidateOperationalPaths();
  if (clientId) revalidatePath(`/clientes/${clientId}`);
  redirectBack(formData, "Recebivel criado", "/financeiro");
}

export async function updateReceivable(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Recebivel sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: receivable, error } = await supabase
    .from("receivables")
    .update({
      description: text(formData, "description"),
      type: text(formData, "type"),
      value: numberValue(formData, "value"),
      due_at: dateValue(formData, "dueAt"),
      status: text(formData, "status"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("client_id,description,status")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "receivable_updated",
    title: "Recebivel atualizado",
    description: `${receivable?.description ?? text(formData, "description")} / status ${receivable?.status ?? text(formData, "status")}`,
    entityType: "receivable",
    entityId: id,
    clientId: receivable?.client_id ?? null,
  });
  revalidateOperationalPaths();
  if (receivable?.client_id) revalidatePath(`/clientes/${receivable.client_id}`);
  redirectBack(formData, "Recebivel salvo", "/financeiro");
}

export async function archiveReceivable(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Recebivel sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: receivable, error } = await supabase
    .from("receivables")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("client_id,description")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "receivable_archived",
    title: "Recebivel arquivado",
    description: receivable?.description ?? "Recebivel",
    entityType: "receivable",
    entityId: id,
    clientId: receivable?.client_id ?? null,
  });
  await revalidateClientProject(receivable?.client_id ?? null, null);
  redirectBack(formData, "Recebivel arquivado", "/financeiro");
}

export async function quickReceivableStatus(formData: FormData) {
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!id || !status) throw new Error("Recebivel sem id ou status.");

  const supabase = createSupabaseAdminClient();
  const { data: receivable, error } = await supabase
    .from("receivables")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("client_id,description,status")
    .maybeSingle();

  if (error) throw new Error(error.message);
  await logActivity({
    action: "receivable_quick_status",
    title: "Status do recebivel atualizado",
    description: `${receivable?.description ?? "Recebivel"} / ${receivable?.status ?? status}`,
    entityType: "receivable",
    entityId: id,
    clientId: receivable?.client_id ?? null,
  });
  await revalidateClientProject(receivable?.client_id ?? null, null);
  redirectBack(formData, "Recebivel atualizado", "/operacional");
}

async function ensureProcessTemplate(processId: string) {
  const process = processRecords.find((item) => item.id === processId);
  const supabase = createSupabaseAdminClient();

  if (!process) {
    const { data: dbProcess, error } = await supabase
      .from("processes")
      .select("id,title,area,status,priority,owner,cadence,source_path,output,checklist")
      .eq("id", processId)
      .maybeSingle();

    if (error || !dbProcess) throw new Error("Processo nao encontrado.");

    return {
      id: dbProcess.id,
      title: dbProcess.title,
      area: dbProcess.area,
      status: dbProcess.status,
      priority: dbProcess.priority,
      owner: dbProcess.owner,
      cadence: dbProcess.cadence,
      source: dbProcess.source_path ?? `/processos/${dbProcess.id}`,
      output: dbProcess.output,
      checklist: Array.isArray(dbProcess.checklist) ? dbProcess.checklist : [],
    };
  }

  const { error } = await supabase.from("processes").upsert({
    id: process.id,
    title: process.title,
    area: process.area,
    status: "active",
    priority: process.priority.toLowerCase(),
    owner: process.owner,
    cadence: process.cadence,
    source_path: process.source,
    output: process.output,
    checklist: process.checklist,
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  return process;
}

export async function createProcessTemplate(formData: FormData) {
  const title = text(formData, "title");
  if (!title) throw new Error("Processo sem titulo.");

  const id = text(formData, "id") ?? `sop-${slug(title)}`;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("processes").insert({
    id,
    title,
    area: text(formData, "area") ?? "Operacao",
    status: text(formData, "status") ?? "draft",
    priority: text(formData, "priority") ?? "medium",
    owner: text(formData, "owner") ?? "Diogo",
    cadence: text(formData, "cadence") ?? "Sob demanda",
    source_path: text(formData, "sourcePath") ?? `/processos/${id}`,
    output: text(formData, "output"),
    checklist: checklistValue(formData),
  });

  if (error) throw new Error(error.message);
  await logActivity({
    action: "process_template_created",
    title: "SOP criado",
    description: title,
    entityType: "process",
    metadata: { processId: id },
  });
  revalidatePath("/processos");
  revalidatePath(`/processos/${id}`);
  redirectBack(formData, "SOP criado", `/processos/${id}`);
}

export async function updateProcessTemplate(formData: FormData) {
  const id = text(formData, "id");
  const title = text(formData, "title");
  if (!id || !title) throw new Error("Processo sem id ou titulo.");

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("processes").upsert({
    id,
    title,
    area: text(formData, "area") ?? "Operacao",
    status: text(formData, "status") ?? "active",
    priority: text(formData, "priority") ?? "medium",
    owner: text(formData, "owner") ?? "Diogo",
    cadence: text(formData, "cadence") ?? "Sob demanda",
    source_path: text(formData, "sourcePath") ?? `/processos/${id}`,
    output: text(formData, "output"),
    checklist: checklistValue(formData),
    updated_at: new Date().toISOString(),
  });

  if (error) throw new Error(error.message);
  await logActivity({
    action: "process_template_updated",
    title: "SOP atualizado",
    description: title,
    entityType: "process",
    metadata: { processId: id },
  });
  revalidatePath("/processos");
  revalidatePath(`/processos/${id}`);
  redirectBack(formData, "SOP salvo", `/processos/${id}`);
}

export async function duplicateProcessTemplate(formData: FormData) {
  const id = text(formData, "id");
  if (!id) throw new Error("Processo sem id.");

  const process = await ensureProcessTemplate(id);
  const newId = `${id}-copia-${Date.now().toString(36)}`;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("processes").insert({
    id: newId,
    title: `${process.title} - copia`,
    area: process.area,
    status: "draft",
    priority: String(process.priority).toLowerCase(),
    owner: process.owner,
    cadence: process.cadence,
    source_path: `/processos/${newId}`,
    output: process.output,
    checklist: process.checklist,
  });

  if (error) throw new Error(error.message);
  await logActivity({
    action: "process_template_duplicated",
    title: "SOP duplicado",
    description: `${process.title} -> ${newId}`,
    entityType: "process",
    metadata: { processId: newId, sourceProcessId: id },
  });
  revalidatePath("/processos");
  redirectBack(formData, "SOP duplicado", `/processos/${newId}`);
}

async function linkedLabel(linkedType: string | null, linkedId: string | null) {
  if (!linkedType || !linkedId) return textLabel(linkedType);

  const supabase = createSupabaseAdminClient();
  const table = linkedType === "project" ? "projects" : linkedType === "client" ? "clients" : null;
  if (!table) return textLabel(linkedType);

  const { data } = await supabase.from(table).select("name").eq("id", linkedId).maybeSingle();
  return data?.name ?? textLabel(linkedType);
}

function textLabel(value: string | null) {
  if (value === "project") return "Projeto";
  if (value === "client") return "Cliente";
  return "Sem vinculo";
}

function revalidateLinked(linkedType: string | null, linkedId: string | null) {
  if (linkedType === "project" && linkedId) revalidatePath(`/projetos/${linkedId}`);
  if (linkedType === "client" && linkedId) revalidatePath(`/clientes/${linkedId}`);
}

export async function createProcessRun(formData: FormData) {
  const processId = text(formData, "processId");
  if (!processId) throw new Error("Processo sem id.");

  const process = await ensureProcessTemplate(processId);
  const supabase = createSupabaseAdminClient();
  const linkedRef = text(formData, "linkedRef");
  const [refType, refId] = linkedRef?.split(":") ?? [];
  const linkedType = refType === "client" || refType === "project" ? refType : null;
  const linkedId = refId ?? null;
  const label = await linkedLabel(linkedType, linkedId);
  const title = text(formData, "title") ?? `${process.title} - ${label}`;

  const { data: run, error } = await supabase
    .from("process_runs")
    .insert({
      process_id: processId,
      title,
      linked_type: linkedType,
      linked_id: linkedId,
      linked_label: label,
      owner: text(formData, "owner") ?? process.owner,
      status: text(formData, "status") ?? "not_started",
      due_at: dateValue(formData, "dueAt"),
      next_step: text(formData, "nextStep"),
      notes: text(formData, "notes"),
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  await supabase.from("process_run_items").insert(
    process.checklist.map((item, index) => ({
      process_run_id: run.id,
      position: index,
      label: item,
    })),
  );

  await logActivity({
    action: "process_run_created",
    title: "Processo iniciado",
    description: title,
    entityType: "process_run",
    entityId: run.id,
    clientId: linkedType === "client" ? linkedId : null,
    projectId: linkedType === "project" ? linkedId : null,
  });

  revalidatePath(`/processos/${processId}`);
  revalidatePath("/processos");
  revalidateLinked(linkedType, linkedId);
  redirectBack(formData, "Execucao criada", `/processos/${processId}`);
}

export async function updateProcessRun(formData: FormData) {
  const id = text(formData, "id");
  const processId = text(formData, "processId");
  if (!id || !processId) throw new Error("Execucao sem id.");

  const supabase = createSupabaseAdminClient();
  const { data: run, error } = await supabase
    .from("process_runs")
    .update({
      title: text(formData, "title"),
      owner: text(formData, "owner"),
      status: text(formData, "status"),
      due_at: dateValue(formData, "dueAt"),
      next_step: text(formData, "nextStep"),
      notes: text(formData, "notes"),
      updated_at: new Date().toISOString(),
      completed_at: text(formData, "status") === "done" ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .select("linked_type,linked_id,title,status")
    .maybeSingle();

  if (error) throw new Error(error.message);

  await logActivity({
    action: "process_run_updated",
    title: "Processo atualizado",
    description: `${run?.title ?? text(formData, "title")} / status ${run?.status ?? text(formData, "status")}`,
    entityType: "process_run",
    entityId: id,
    clientId: run?.linked_type === "client" ? run.linked_id : null,
    projectId: run?.linked_type === "project" ? run.linked_id : null,
  });

  revalidatePath(`/processos/${processId}`);
  revalidatePath("/processos");
  revalidateLinked(run?.linked_type ?? null, run?.linked_id ?? null);
  redirectBack(formData, "Execucao salva", `/processos/${processId}`);
}

async function requireDeliverySession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!await verifySession(token)) throw new Error("Sessão inválida.");
}

export async function updateDeliveryItem(data: {
  id: string; status?: string; title?: string; owner?: string;
  risk?: string; dueAt?: string; note?: string;
}) {
  await requireDeliverySession();
  const patch: Record<string, string> = { updated_at: new Date().toISOString() };
  if (data.title !== undefined) {
    if (!data.title.trim()) throw new Error("Informe o título.");
    patch.title = data.title.trim();
  }
  if (data.status !== undefined) patch.status = deliveryStatus(data.status);
  if (data.owner !== undefined) {
    if (!data.owner.trim()) throw new Error("Informe o responsável.");
    patch.owner = data.owner.trim();
  }
  if (data.risk !== undefined) patch.risk = deliveryRisk(data.risk);
  if (data.dueAt !== undefined) patch.due_at = deliveryDate(data.dueAt);
  if (data.note !== undefined) patch.note = data.note;
  const { error } = await createSupabaseAdminClient().from("deliveries")
    .update(patch).eq("id", data.id).select("id").single();
  if (error) throw new Error(error.message);
  revalidateOperationalPaths();
}

export async function createDeliveryItem(data: {
  title: string; projectId?: string | null; clientId?: string | null;
  owner: string; status: string; risk: string; dueAt: string; note?: string; type?: string;
}) {
  await requireDeliverySession();
  if (!data.title.trim() || !data.owner.trim()) throw new Error("Informe título e responsável.");
  const linkedClientId = data.projectId ? await projectClientId(data.projectId) : null;
  if (data.projectId && !linkedClientId) throw new Error("Projeto inválido.");
  if (data.clientId && linkedClientId && data.clientId !== linkedClientId) throw new Error("Cliente e projeto incompatíveis.");
  const { data: created, error } = await createSupabaseAdminClient().from("deliveries").insert({
    title: data.title.trim(), project_id: data.projectId || null,
    client_id: data.clientId || linkedClientId, owner: data.owner.trim(),
    status: deliveryStatus(data.status), risk: deliveryRisk(data.risk),
    due_at: deliveryDate(data.dueAt), note: data.note || null, type: data.type || null,
  }).select("id").single();
  if (error || !created) throw new Error(error?.message || "Entrega não criada.");
  revalidateOperationalPaths();
  return created.id as string;
}
