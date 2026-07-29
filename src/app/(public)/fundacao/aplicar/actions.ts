"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Answers = Record<string, string | string[]>;

function text(answers: Answers, key: string) {
  const value = answers[key];
  return typeof value === "string" ? value : "";
}

function list(answers: Answers, key: string) {
  const value = answers[key];
  return Array.isArray(value)
    ? value
    : typeof value === "string" && value
      ? [value]
      : [];
}

function calculateScore(answers: Answers) {
  let score = 0;

  const ticket = text(answers, "ticket");
  if (ticket.includes("acima de R$2k")) score += 25;
  else if (ticket.includes("R$500 a R$2k")) score += 18;
  else if (ticket.includes("R$150 a R$500")) score += 10;

  const revenue = text(answers, "faturamento");
  if (revenue.includes("R$30k a R$80k")) score += 20;
  else if (revenue.includes("acima de R$80k")) score += 25;
  else if (revenue.includes("R$10k a R$30k")) score += 12;

  const estrutura = text(answers, "estrutura");
  if (estrutura.includes("nao funciona bem")) score += 15;
  else if (estrutura.includes("nao tenho")) score += 10;
  else if (estrutura.includes("funciona")) score += 8;

  const trafego = text(answers, "trafego");
  if (trafego.includes("R$1k a R$3k")) score += 15;
  else if (trafego.includes("acima de R$3k")) score += 20;
  else if (trafego.includes("ate R$1k")) score += 8;

  const motivo = text(answers, "motivo");
  if (motivo.trim().length > 60) score += 15;

  return Math.min(100, score);
}

function recommendProduct(score: number) {
  if (score >= 60) return "FUNDACAO";
  if (score >= 35) return "FUNDACAO ENTRADA";
  return "Nao aprovado — ticket ou estagio fora do ICP";
}

function priorityFromScore(score: number) {
  if (score >= 70) return "high";
  if (score >= 45) return "medium";
  return "low";
}

export async function submitFundacaoApplication(answers: Answers) {
  const supabase = createSupabaseAdminClient();
  const score = calculateScore(answers);
  const recommendedProduct = recommendProduct(score);
  const name = text(answers, "nome") || "Aplicacao sem nome";
  const business = text(answers, "negocio") || "Negocio nao informado";
  const status = score >= 55 ? "approved" : "new";
  const nextAction =
    score >= 55
      ? "Contato WA em ate 24h — apresentar FUNDACAO."
      : "Revisar manualmente antes de contato.";

  const { data: application, error: applicationError } = await supabase
    .from("applications")
    .insert({
      name,
      email: text(answers, "email"),
      whatsapp: text(answers, "whatsapp"),
      source: text(answers, "origem"),
      business,
      offer: text(answers, "negocio"),
      ticket: text(answers, "ticket"),
      revenue: text(answers, "faturamento"),
      acquisition: list(answers, "vazamento"),
      bottleneck: list(answers, "vazamento").join(", "),
      budget: text(answers, "trafego"),
      reason: text(answers, "motivo"),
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
      business,
      source: text(answers, "origem"),
      stage: "application",
      priority: priorityFromScore(score),
      score,
      recommended_product: recommendedProduct,
      value: recommendedProduct === "FUNDACAO" ? 2000 : 900,
      probability: score >= 70 ? 55 : score >= 45 ? 30 : 10,
      owner: "Diogo",
      next_action: nextAction,
      notes: `FUNDACAO — Vazamento: ${list(answers, "vazamento").join(", ") || "nao informado"}`,
    })
    .select("id")
    .single();

  if (leadError) {
    return { ok: false, error: leadError.message };
  }

  return {
    ok: true,
    score,
    recommendedProduct,
    applicationId: application.id,
    leadId: lead.id,
  };
}
