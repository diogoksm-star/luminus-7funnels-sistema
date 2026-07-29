"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { processRecords } from "@/lib/process-workspace";

type Answers = Record<string, string | string[]>;

function text(answers: Answers, key: string) {
  const value = answers[key];
  return typeof value === "string" ? value : "";
}

// Mapeamento dos 5 pontos de vazamento com base nas respostas
function detectLeaks(answers: Answers): string[] {
  const leaks: string[] = [];

  // 1. Página
  const pagina = text(answers, "tem_pagina");
  if (
    pagina.includes("direto para o WhatsApp") ||
    pagina.includes("Instagram, Linktree") ||
    pagina.includes("WordPress")
  ) {
    leaks.push("Página — não prepara o lead antes da conversa");
  }

  // 2. Qualificação
  const qualificacao = text(answers, "tem_qualificacao");
  if (
    qualificacao.includes("sem nenhum contexto") ||
    qualificacao.includes("formulário simples")
  ) {
    leaks.push("Qualificação — o lead chega sem contexto ou score");
  }

  // 3. Rastreamento
  const tracking = text(answers, "tracking");
  if (
    tracking.includes("não sei de onde vêm") ||
    tracking.includes("Só pelo painel")
  ) {
    leaks.push("Rastreamento — sem origem real por campanha e criativo");
  }

  // 4. CRM
  const crm = text(answers, "crm_atual");
  if (crm.includes("WhatsApp") || crm.includes("Planilha") || crm.includes("Não registro")) {
    leaks.push("CRM — leads entram sem registro, pipeline e acompanhamento");
  }

  // 5. WhatsApp / contexto
  const wa = text(answers, "wa_contexto");
  if (
    wa.includes("descubro tudo durante a conversa") ||
    wa.includes("Às vezes")
  ) {
    leaks.push("WhatsApp — a conversa começa do zero a cada lead");
  }

  return leaks;
}

function calculateScore(answers: Answers, leaks: string[]) {
  let score = 0;

  // Fit financeiro
  const faturamento = text(answers, "faturamento");
  if (faturamento.includes("R$30.000 a R$80.000")) score += 20;
  else if (faturamento.includes("Acima de R$80.000")) score += 25;
  else if (faturamento.includes("R$10.000 a R$30.000")) score += 12;
  else if (faturamento.includes("Até R$10.000")) score += 6;

  const ticket = text(answers, "ticket");
  if (ticket.includes("R$2.000 a R$5.000")) score += 15;
  else if (ticket.includes("R$5.000 a R$15.000")) score += 18;
  else if (ticket.includes("Acima de R$15.000")) score += 18;
  else if (ticket.includes("R$500 a R$2.000")) score += 8;

  // Capacidade de investimento
  const capacidade = text(answers, "capacidade");
  if (capacidade.includes("Acima de R$3.000")) score += 20;
  else if (capacidade.includes("R$1.500 e R$3.000")) score += 16;
  else if (capacidade.includes("R$500 e R$1.500")) score += 10;
  else if (capacidade.includes("projeto pontual")) score += 8;

  // Necessidade real: mais vazamentos = mais fit para o FUNDAÇÃO
  score += leaks.length * 6;

  // Urgência
  const motivo = text(answers, "motivo");
  if (motivo.trim().length > 80) score += 8;

  return Math.min(100, score);
}

function priorityFromScore(score: number) {
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}

function recommendProduct(score: number, answers: Answers) {
  const capacidade = text(answers, "capacidade");
  if (capacidade.includes("projeto pontual")) return "Projeto de Implementação";
  if (capacidade.includes("Menos de R$500")) return "Sem fit agora";
  if (score >= 40) return "FUNDAÇÃO";
  return "Sem fit agora";
}

export async function submitDiagnostico(answers: Answers) {
  const supabase = createSupabaseAdminClient();
  const leaks = detectLeaks(answers);
  const score = calculateScore(answers, leaks);
  const recommendedProduct = recommendProduct(score, answers);
  const name = text(answers, "nome") || "Diagnóstico sem nome";
  const segmento = text(answers, "segmento") || "Segmento não informado";
  const status = score >= 65 ? "approved" : "new";
  const nextAction =
    score >= 65
      ? `Aprovar e enviar diagnóstico via WhatsApp. Pontos de vazamento: ${leaks.join("; ")}`
      : "Revisar manualmente antes de aprovar.";

  const { data: application, error: applicationError } = await supabase
    .from("applications")
    .insert({
      name,
      email: text(answers, "email"),
      whatsapp: text(answers, "whatsapp"),
      source: text(answers, "origem"),
      business: segmento,
      offer: text(answers, "ticket"),
      ticket: text(answers, "ticket"),
      revenue: text(answers, "faturamento"),
      acquisition: [text(answers, "lead_chega_como")],
      bottleneck: text(answers, "gargalo"),
      budget: text(answers, "capacidade"),
      reason: text(answers, "motivo"),
      extra: leaks.join(" | "),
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

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .insert({
      application_id: application.id,
      name,
      business: segmento,
      source: text(answers, "origem"),
      stage: "application",
      priority: priorityFromScore(score),
      score,
      recommended_product: recommendedProduct,
      value: recommendedProduct === "FUNDAÇÃO" ? 2000 : 900,
      probability: score >= 75 ? 60 : score >= 50 ? 40 : 20,
      owner: "Diogo",
      next_action: nextAction,
      notes: `Vazamentos (${leaks.length}/5): ${leaks.join(" · ")}`,
    })
    .select("id")
    .single();

  if (leadError) {
    return { ok: false, error: leadError.message };
  }

  const sop = processRecords.find((p) => p.id === "sop-fit");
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
        title: `Diagnóstico - ${name}`,
        linked_type: "lead",
        linked_id: lead.id,
        linked_label: segmento,
        owner: "Diogo",
        status: "in_progress",
        next_step: nextAction,
        notes: `Score ${score}/100 · ${leaks.length} vazamentos · Produto: ${recommendedProduct}`,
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
    leaks,
    recommendedProduct,
    applicationId: application.id,
    leadId: lead.id,
  };
}
