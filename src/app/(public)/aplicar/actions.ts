"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { processRecords } from "@/lib/process-workspace";

type Answers = Record<string, string | string[]>;

function text(answers: Answers, key: string) {
  const value = answers[key];
  return typeof value === "string" ? value : "";
}

function list(answers: Answers, key: string) {
  const value = answers[key];
  return Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
}

function calculateScore(answers: Answers) {
  let score = 0;

  const revenue = text(answers, "faturamento");
  if (revenue.includes("R$30.000 a R$80.000")) score += 20;
  else if (revenue.includes("R$80.000 a R$200.000")) score += 25;
  else if (revenue.includes("Acima de R$200.000")) score += 25;
  else if (revenue.includes("R$10.000 a R$30.000")) score += 10;

  const ticket = text(answers, "ticket");
  if (ticket.includes("R$2.000 a R$5.000")) score += 15;
  else if (ticket.includes("R$5.000 a R$10.000")) score += 18;
  else if (ticket.includes("Acima de R$10.000")) score += 18;
  else if (ticket.includes("R$500 a R$2.000")) score += 8;

  const traffic = text(answers, "trafego");
  if (traffic.includes("consistente")) score += 15;
  else if (traffic.includes("irregular")) score += 10;
  else if (traffic.includes("ja rodei")) score += 6;

  const acquisition = list(answers, "aquisicao");
  if (acquisition.some((item) => ["Conteudo organico", "Trafego pago", "Indicacao de clientes", "Base propria"].includes(item))) {
    score += 15;
  }

  const budget = text(answers, "capacidade");
  if (budget.includes("R$20.000 a R$50.000") || budget.includes("acima de R$50.000")) score += 17;
  else if (budget.includes("R$5.000 e R$20.000")) score += 12;
  else if (budget.includes("ate R$5.000")) score += 4;

  const reason = text(answers, "motivo");
  if (reason.trim().length > 80) score += 10;

  return Math.min(100, score);
}

function recommendProduct(score: number, answers: Answers) {
  const revenue = text(answers, "faturamento");
  const budget = text(answers, "capacidade");
  const bottleneck = text(answers, "gargalo");

  if (
    score >= 85 ||
    revenue.includes("Acima de R$200.000") ||
    budget.includes("acima de R$50.000")
  ) {
    return "Coprodução de Crescimento";
  }

  if (score >= 68 || bottleneck.includes("Dados") || revenue.includes("R$80.000 a R$200.000")) {
    return "Retainer de Operação";
  }

  if (score >= 45) return "Sprint de Implementação";
  return "Projeto / Não aprovado";
}

function priorityFromScore(score: number) {
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}

function valueFromProduct(product: string) {
  if (product === "Coprodução de Crescimento") return 18000;
  if (product === "Retainer de Operação") return 12000;
  if (product === "Sprint de Implementação") return 6000;
  return 3000;
}

export async function submitApplication(answers: Answers) {
  const supabase = createSupabaseAdminClient();
  const score = calculateScore(answers);
  const recommendedProduct = recommendProduct(score, answers);
  const name = text(answers, "nome") || "Aplicacao sem nome";
  const business = text(answers, "negocio") || "Negocio nao informado";
  const status = score >= 70 ? "approved" : "new";
  const nextAction =
    score >= 70
      ? "Aprovar fit e convidar para diagnostico."
      : "Revisar manualmente antes de aprovar diagnostico.";

  const { data: application, error: applicationError } = await supabase
    .from("applications")
    .insert({
      name,
      email: text(answers, "email"),
      whatsapp: text(answers, "whatsapp"),
      source: text(answers, "origem"),
      business,
      offer: text(answers, "oferta"),
      ticket: text(answers, "ticket"),
      revenue: text(answers, "faturamento"),
      acquisition: list(answers, "aquisicao"),
      bottleneck: text(answers, "gargalo"),
      budget: text(answers, "capacidade"),
      reason: text(answers, "motivo"),
      extra: text(answers, "extra"),
      answers,
      score,
      recommended_product: recommendedProduct,
      status,
      next_action: nextAction,
    })
    .select("id")
    .single();

  if (applicationError) {
    return { ok: false, error: applicationError.message };
  }

  const value = valueFromProduct(recommendedProduct);
  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .insert({
      application_id: application.id,
      name,
      business,
      source: text(answers, "origem"),
      stage: "application",
      priority: priorityFromScore(score),
      score,
      recommended_product: recommendedProduct,
      value,
      probability: score >= 75 ? 55 : score >= 50 ? 35 : 15,
      owner: "Diogo",
      next_action: nextAction,
      notes: `Gargalo: ${text(answers, "gargalo") || "nao informado"}`,
    })
    .select("id")
    .single();

  if (leadError) {
    return { ok: false, error: leadError.message };
  }

  const sop = processRecords.find((process) => process.id === "sop-fit");
  if (sop) {
    await supabase.from("processes").upsert({
      id: sop.id,
      title: sop.title,
      area: sop.area,
      status: "active",
      priority: sop.priority.toLowerCase(),
      owner: sop.owner,
      cadence: sop.cadence,
      source_path: sop.source,
      output: sop.output,
      checklist: sop.checklist,
    });

    const { data: run } = await supabase
      .from("process_runs")
      .insert({
        process_id: sop.id,
        title: `Triagem - ${name}`,
        linked_type: "lead",
        linked_id: lead.id,
        linked_label: business,
        owner: "Diogo",
        status: "in_progress",
        next_step: nextAction,
        notes: `Score ${score}/100. Produto indicado: ${recommendedProduct}.`,
      })
      .select("id")
      .single();

    if (run) {
      await supabase.from("process_run_items").insert(
        sop.checklist.map((item, index) => ({
          process_run_id: run.id,
          position: index,
          label: item,
        })),
      );
    }
  }

  return {
    ok: true,
    score,
    recommendedProduct,
    applicationId: application.id,
    leadId: lead.id,
  };
}
