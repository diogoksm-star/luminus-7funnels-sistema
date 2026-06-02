import {
  getProcessExecutions as getFallbackExecutions,
  getProcessHistory,
  getProcess,
  processRecords,
  type processExecutions,
} from "@/lib/process-workspace";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type FallbackExecution = (typeof processExecutions)[number];
type FallbackProcess = (typeof processRecords)[number];

type ProcessRow = {
  id: string;
  title: string;
  area: string;
  status: string;
  priority: string;
  owner: string;
  cadence: string | null;
  source_path: string | null;
  output: string | null;
  checklist: string[] | null;
};

export type DbProcessRunItem = {
  id: string;
  process_run_id: string;
  position: number;
  label: string;
  checked: boolean;
  item_owner: string | null;
  item_due_at: string | null;
};

export type DbProcessRun = {
  id: string;
  process_id: string;
  title: string;
  linked_type: string | null;
  linked_id: string | null;
  linked_label: string | null;
  owner: string;
  status: string;
  due_at: string | null;
  started_at: string | null;
  next_step: string | null;
  notes: string | null;
  items: DbProcessRunItem[];
};

export type ProcessExecutionView =
  | {
      source: "db";
      id: string;
      title: string;
      linkedTo: string;
      type: string;
      owner: string;
      status: string;
      dueDate: string;
      dueAtInput: string;
      startedAt: string;
      nextStep: string;
      notes: string;
      items: DbProcessRunItem[];
    }
  | (FallbackExecution & { source: "fallback"; items: DbProcessRunItem[] });

function mapStatus(status: string) {
  const map: Record<string, FallbackProcess["status"]> = {
    active: "Ativo",
    review: "Em revisao",
    draft: "Rascunho",
    Ativo: "Ativo",
    "Em revisao": "Em revisao",
    Rascunho: "Rascunho",
  };
  return map[status] ?? "Rascunho";
}

function mapPriority(priority: string) {
  const map: Record<string, FallbackProcess["priority"]> = {
    high: "Alta",
    medium: "Media",
    low: "Baixa",
    alta: "Alta",
    media: "Media",
    baixa: "Baixa",
    Alta: "Alta",
    Media: "Media",
    Baixa: "Baixa",
  };
  return map[priority] ?? "Media";
}

function mapProcess(row: ProcessRow): FallbackProcess {
  return {
    id: row.id,
    title: row.title,
    area: row.area as FallbackProcess["area"],
    status: mapStatus(row.status),
    priority: mapPriority(row.priority),
    owner: row.owner,
    cadence: row.cadence ?? "Sob demanda",
    source: row.source_path ?? `/processos/${row.id}`,
    output: row.output ?? "Saida ainda nao definida.",
    checklist: Array.isArray(row.checklist) ? row.checklist : [],
  };
}

export async function getProcessTemplates() {
  if (!hasSupabaseAdminConfig()) return processRecords.map((process) => ({ ...process, sourceType: "fallback" as const }));

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("processes")
    .select("id,title,area,status,priority,owner,cadence,source_path,output,checklist")
    .order("created_at", { ascending: false });

  const fallback = processRecords.map((process) => ({ ...process, sourceType: "fallback" as const }));

  if (error || !data?.length) return fallback;

  const dbProcesses = (data as unknown as ProcessRow[]).map((row) => ({ ...mapProcess(row), sourceType: "db" as const }));
  const dbIds = new Set(dbProcesses.map((process) => process.id));
  return [...dbProcesses, ...fallback.filter((process) => !dbIds.has(process.id))];
}

export async function getProcessTemplate(processId: string) {
  if (!hasSupabaseAdminConfig()) return getProcess(processId) ?? null;

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("processes")
    .select("id,title,area,status,priority,owner,cadence,source_path,output,checklist")
    .eq("id", processId)
    .maybeSingle();

  if (!error && data) return mapProcess(data as unknown as ProcessRow);
  return getProcess(processId) ?? null;
}

export async function getProcessRuns(processId: string): Promise<ProcessExecutionView[]> {
  if (!hasSupabaseAdminConfig()) {
    return getFallbackExecutions(processId).map((execution) => ({
      ...execution,
      source: "fallback",
      items: [],
    }));
  }

  const supabase = createSupabaseAdminClient();
  const { data: runs, error } = await supabase
    .from("process_runs")
    .select("id,process_id,title,linked_type,linked_id,linked_label,owner,status,due_at,started_at,next_step,notes")
    .eq("process_id", processId)
    .order("created_at", { ascending: false });

  if (error || !runs?.length) {
    return getFallbackExecutions(processId).map((execution) => ({
      ...execution,
      source: "fallback",
      items: [],
    }));
  }

  const { data: items } = await supabase
    .from("process_run_items")
    .select("id,process_run_id,position,label,checked,item_owner,item_due_at")
    .in(
      "process_run_id",
      runs.map((run) => run.id),
    )
    .order("position", { ascending: true });

  return runs.map((run) => ({
    source: "db",
    id: run.id,
    title: run.title,
    linkedTo: run.linked_label ?? "Sem vinculo",
    type: run.linked_type ?? "Execucao",
    owner: run.owner,
    status: run.status,
    dueDate: run.due_at ? new Date(run.due_at).toLocaleDateString("pt-BR") : "Sem prazo",
    dueAtInput: run.due_at ? run.due_at.slice(0, 10) : "",
    startedAt: run.started_at ? new Date(run.started_at).toLocaleDateString("pt-BR") : "Agora",
    nextStep: run.next_step ?? "Definir proximo passo.",
    notes: run.notes ?? "",
    items: (items ?? []).filter((item) => item.process_run_id === run.id),
  }));
}

export function getProcessHistoryView(processId: string) {
  return getProcessHistory(processId);
}
