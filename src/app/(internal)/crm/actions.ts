"use server";

import { revalidatePath } from "next/cache";
import { processRecords } from "@/lib/process-workspace";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function mrrFromProduct(product: string | null) {
  // Preserve pricing when an existing lead still carries a historical product.
  const historical: Record<string, number> = { "FLUXO Scale": 4800, "FLUXO Core": 3500, "FLUXO Essencial": 2500 };
  if (product && historical[product]) return historical[product];
  if (product === "Coprodução de Crescimento") return 6000;
  if (product === "Retainer de Operação") return 4000;
  if (product === "Sprint de Implementação") return 3500;
  return 0;
}

function isoDatePlus(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function isoMonthPlus(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

function scopeFromProduct(product: string) {
  if (product === "Coprodução de Crescimento" || product === "FLUXO Scale") {
    return ["2 canais ou 2 ofertas", "30 criativos/mês", "Dashboard de decisão", "Handoff comercial"];
  }

  if (product === "FLUXO Essencial") {
    return ["1 canal dominante", "12 criativos/mes", "Tracking base", "Relatorio quinzenal"];
  }

  if (product === "Sprint de Implementação") {
    return ["Entrega pontual", "Página + Tracking", "Setup inicial de campanhas", "Relatório de go-live"];
  }

  return ["1 canal dominante", "25 criativos/mês", "Até 2 páginas ou fluxos", "Dashboard de decisão"];
}

async function ensureProcessRun({
  processId,
  title,
  linkedId,
  linkedLabel,
  nextStep,
  notes,
}: {
  processId: string;
  title: string;
  linkedId: string;
  linkedLabel: string;
  nextStep: string;
  notes: string;
}) {
  const supabase = createSupabaseAdminClient();
  const process = processRecords.find((item) => item.id === processId);
  if (!process) return;

  await supabase.from("processes").upsert({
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
  });

  const { data: existing } = await supabase
    .from("process_runs")
    .select("id")
    .eq("process_id", processId)
    .eq("linked_id", linkedId)
    .maybeSingle();

  if (existing) return;

  const { data: run } = await supabase
    .from("process_runs")
    .insert({
      process_id: processId,
      title,
      linked_type: "lead",
      linked_id: linkedId,
      linked_label: linkedLabel,
      owner: process.owner,
      status: "in_progress",
      next_step: nextStep,
      notes,
    })
    .select("id")
    .single();

  if (!run) return;

  await supabase.from("process_run_items").insert(
    process.checklist.map((item, index) => ({
      process_run_id: run.id,
      position: index,
      label: item,
    })),
  );
}

async function getLead(leadId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id,name,business,recommended_product,value,score")
    .eq("id", leadId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

async function updateLeadStage(leadId: string, stage: string, nextAction: string, probability: number) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("leads")
    .update({
      stage,
      next_action: nextAction,
      probability,
      updated_at: new Date().toISOString(),
    })
    .eq("id", leadId);

  if (error) throw new Error(error.message);
}

export async function approveFit(formData: FormData) {
  const leadId = String(formData.get("leadId"));
  const lead = await getLead(leadId);

  await updateLeadStage(leadId, "fit", "Enviar convite para diagnostico.", 55);

  await ensureProcessRun({
    processId: "sop-fit",
    title: `Triagem - ${lead.name}`,
    linkedId: lead.id,
    linkedLabel: lead.business ?? lead.name,
    nextStep: "Fit aprovado. Enviar convite para diagnostico.",
    notes: `Score ${lead.score}/100. Produto indicado: ${lead.recommended_product ?? "A definir"}.`,
  });

  revalidatePath("/crm");
  revalidatePath("/dashboard");
}

export async function scheduleDiagnostic(formData: FormData) {
  const leadId = String(formData.get("leadId"));
  const lead = await getLead(leadId);

  await updateLeadStage(leadId, "diagnostic", "Preparar roteiro do diagnostico.", 70);

  await ensureProcessRun({
    processId: "sop-diagnostico",
    title: `Diagnostico - ${lead.name}`,
    linkedId: lead.id,
    linkedLabel: lead.business ?? lead.name,
    nextStep: "Preparar roteiro, ler aplicacao e mapear gargalo principal.",
    notes: `Produto indicado: ${lead.recommended_product ?? "A definir"}.`,
  });

  revalidatePath("/crm");
  revalidatePath("/dashboard");
}

export async function sendProposal(formData: FormData) {
  const leadId = String(formData.get("leadId"));
  const lead = await getLead(leadId);

  await updateLeadStage(leadId, "proposal", "Enviar proposta e definir follow-up.", 80);

  await ensureProcessRun({
    processId: "sop-proposta",
    title: `Proposta - ${lead.name}`,
    linkedId: lead.id,
    linkedLabel: lead.business ?? lead.name,
    nextStep: "Transformar diagnostico em escopo e enviar proposta.",
    notes: `Valor estimado: ${lead.value}. Produto: ${lead.recommended_product ?? "A definir"}.`,
  });

  revalidatePath("/crm");
  revalidatePath("/dashboard");
}

export async function closeClient(formData: FormData) {
  const leadId = String(formData.get("leadId"));
  const lead = await getLead(leadId);
  const supabase = createSupabaseAdminClient();
  const product = lead.recommended_product ?? "Retainer de Operação";
  const mrr = mrrFromProduct(product);

  await updateLeadStage(leadId, "client", "Criar onboarding e iniciar operacao.", 100);

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .insert({
      name: lead.business ?? lead.name,
      product,
      status: "active",
      owner: "Diogo",
      notes: `Criado a partir do lead ${lead.name}.`,
    })
    .select("id,name")
    .single();

  if (clientError) throw new Error(clientError.message);

  const today = isoDatePlus(0);
  let contractId: string | null = null;

  if (mrr > 0) {
    const { data: contract, error: contractError } = await supabase
      .from("contracts")
      .insert({
        client_id: client.id,
        product,
        mrr,
        total_contract: mrr * 3,
        status: "active",
        start_at: today,
        renewal_at: isoMonthPlus(3),
        next_invoice_at: isoMonthPlus(1),
      })
      .select("id")
      .single();

    if (contractError) throw new Error(contractError.message);
    contractId = contract.id;
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .insert({
      client_id: client.id,
      name: `${product} - ${client.name}`,
      product,
      status: "onboarding",
      owner: "Diogo",
      progress: 10,
      start_at: today,
      due_at: isoDatePlus(30),
      next_call_at: new Date(`${isoDatePlus(3)}T14:00:00`).toISOString(),
      next_milestone: "Onboarding, acessos, tracking e primeiro ciclo de execucao.",
      risk: "on_track",
      scope: scopeFromProduct(product),
    })
    .select("id")
    .single();

  if (projectError) throw new Error(projectError.message);

  const deliverySeeds = [
    ["Mapa de operacao inicial", "Documento", "Diogo", 2, "today", "Validar gargalo, oferta, tese e ordem dos primeiros testes."],
    ["Coleta de acessos e assets", "Onboarding", "Diogo", 2, "today", "Contas de anuncio, dominio, CRM, criativos, provas e materiais do cliente."],
    ["Setup tracking e eventos", "Tracking", "Marketing", 5, "on_track", "Pixel, tags, eventos e nomenclatura minima antes da primeira campanha."],
    ["Briefing de criativos iniciais", "Criativos", "Diogo", 7, "on_track", "Separar angulos por dor, desejo, prova, mecanismo e objecao."],
    ["Dashboard de decisao", "Relatorio", "Marketing", 12, "on_track", "Consolidar CPL, CAC, etapa do funil, criativo vencedor e proximo teste."],
  ] as const;

  await supabase.from("deliveries").insert(
    deliverySeeds.map(([title, type, owner, days, risk, note]) => ({
      project_id: project.id,
      client_id: client.id,
      title,
      type,
      owner,
      status: "todo",
      due_at: isoDatePlus(days),
      risk,
      note,
    })),
  );

  if (mrr > 0) {
    await supabase.from("receivables").insert({
      client_id: client.id,
      contract_id: contractId,
      description: `${product} - ${client.name} - Mes 1`,
      type: "Mensalidade",
      value: mrr,
      due_at: today,
      status: "confirmed",
    });
  }

  await ensureProcessRun({
    processId: "sop-onboarding-cliente",
    title: `Onboarding - ${client.name}`,
    linkedId: lead.id,
    linkedLabel: client.name,
    nextStep: "Criar pasta, grupo, coletar acessos e agendar kick-off.",
    notes: `Cliente fechado a partir do CRM. Produto: ${product}.`,
  });

  revalidatePath("/crm");
  revalidatePath("/dashboard");
  revalidatePath("/processos");
  revalidatePath("/operacional");
  revalidatePath("/projetos");
  revalidatePath("/entregas");
  revalidatePath("/financeiro");
}
