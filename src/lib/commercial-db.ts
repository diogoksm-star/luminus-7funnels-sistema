import {
  applications as fallbackApplications,
  commercialTotals as fallbackTotals,
  fmtCurrency,
  pipelineStages,
} from "@/lib/commercial-pipeline";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type LeadRow = {
  id: string;
  name: string;
  business: string | null;
  source: string | null;
  stage: string;
  priority: string;
  score: number;
  recommended_product: string | null;
  value: number;
  probability: number;
  next_action: string | null;
  notes: string | null;
  applications?:
    | {
        revenue: string | null;
        bottleneck: string | null;
      }
    | {
        revenue: string | null;
        bottleneck: string | null;
      }[]
    | null;
};

type LeadDetailRow = LeadRow & {
  created_at: string;
  updated_at: string;
  application_id: string | null;
  applications?:
    | {
        id: string;
        email: string | null;
        whatsapp: string | null;
        offer: string | null;
        ticket: string | null;
        revenue: string | null;
        acquisition: string[] | null;
        bottleneck: string | null;
        budget: string | null;
        reason: string | null;
        extra: string | null;
        answers: Record<string, unknown> | null;
        status: string | null;
      }
    | {
        id: string;
        email: string | null;
        whatsapp: string | null;
        offer: string | null;
        ticket: string | null;
        revenue: string | null;
        acquisition: string[] | null;
        bottleneck: string | null;
        budget: string | null;
        reason: string | null;
        extra: string | null;
        answers: Record<string, unknown> | null;
        status: string | null;
      }[]
    | null;
};

export type LeadDetailApplication = NonNullable<
  Exclude<LeadDetailRow["applications"], unknown[]>
>;

function stageLabel(stage: string) {
  if (stage === "fit") return "Fit aprovado";
  if (stage === "diagnostic") return "Diagnostico";
  if (stage === "proposal") return "Proposta";
  if (stage === "closing") return "Fechamento";
  if (stage === "client") return "Cliente";
  return "Aplicacao";
}

function priorityLabel(priority: string) {
  if (priority === "high") return "Alta";
  if (priority === "low") return "Baixa";
  return "Media";
}

function statusLabel(stage: string, score: number) {
  if (stage === "client") return "Contrato";
  if (stage === "proposal") return "Proposta enviada";
  if (stage === "diagnostic") return "Diagnostico marcado";
  if (score >= 70) return "Aprovado";
  return "Novo";
}

function mapLead(row: LeadRow) {
  const application = Array.isArray(row.applications)
    ? row.applications[0]
    : row.applications;

  return {
    id: row.id,
    name: row.name,
    business: row.business ?? "Negocio sem nome",
    niche: "",
    source: row.source ?? "Aplicacao",
    revenue: application?.revenue ?? "Nao informado",
    ticket: "",
    acquisition: "",
    bottleneck: application?.bottleneck ?? "Nao informado",
    budget: "",
    score: row.score,
    priority: priorityLabel(row.priority),
    status: statusLabel(row.stage, row.score),
    stage: stageLabel(row.stage),
    recommendedProduct: row.recommended_product ?? "A definir",
    value: Number(row.value ?? 0),
    probability: row.probability,
    nextAction: row.next_action ?? "Definir proximo passo.",
    nextActionDate: "Hoje",
    lastTouch: "Agora",
    notes: row.notes ?? "Lead criado a partir da Aplicacao luminus.",
  };
}

function getApplication<T>(applications: T | T[] | null | undefined) {
  return Array.isArray(applications) ? applications[0] : applications;
}

export async function getCommercialData() {
  if (!hasSupabaseAdminConfig()) {
    return {
      applications: fallbackApplications,
      totals: fallbackTotals,
      source: "fallback" as const,
    };
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id,name,business,source,stage,priority,score,recommended_product,value,probability,next_action,notes,applications(revenue,bottleneck)")
    .order("created_at", { ascending: false });

  if (error || !data?.length) {
    return {
      applications: fallbackApplications,
      totals: fallbackTotals,
      source: "fallback" as const,
    };
  }

  const applications = (data as unknown as LeadRow[]).map(mapLead);
  const totals = {
    activeApplications: applications.filter((app) => app.stage !== "Cliente").length,
    highPriority: applications.filter((app) => app.priority === "Alta" && app.stage !== "Cliente").length,
    weightedPipeline: applications.reduce(
      (sum, app) => sum + app.value * (app.probability / 100),
      0,
    ),
    mrr: 0,
    actionsToday: applications.filter((app) => app.nextActionDate === "Hoje").length,
    openProposals: applications.filter((app) => app.stage === "Proposta").length,
  };

  return {
    applications,
    totals,
    source: "supabase" as const,
  };
}

export async function getLeadDetail(leadId: string) {
  if (!hasSupabaseAdminConfig()) return null;

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("leads")
    .select(
      "id,created_at,updated_at,application_id,name,business,source,stage,priority,score,recommended_product,value,probability,next_action,notes,applications(id,email,whatsapp,offer,ticket,revenue,acquisition,bottleneck,budget,reason,extra,answers,status)",
    )
    .eq("id", leadId)
    .single();

  if (error || !data) return null;

  const row = data as unknown as LeadDetailRow;
  const application = getApplication(row.applications);

  const { data: runs } = await supabase
    .from("process_runs")
    .select("id,process_id,title,status,due_at,started_at,next_step,notes,created_at")
    .eq("linked_id", leadId)
    .order("created_at", { ascending: false });

  const { data: runItems } = runs?.length
    ? await supabase
        .from("process_run_items")
        .select("id,process_run_id,position,label,checked")
        .in(
          "process_run_id",
          runs.map((run) => run.id),
        )
        .order("position", { ascending: true })
    : { data: [] };

  return {
    lead: mapLead(row),
    raw: {
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      stage: row.stage,
      priority: row.priority,
      applicationId: row.application_id,
    },
    application: application as LeadDetailApplication | undefined,
    runs: (runs ?? []).map((run) => ({
      ...run,
      items: (runItems ?? []).filter((item) => item.process_run_id === run.id),
    })),
  };
}

export { fmtCurrency, pipelineStages };
