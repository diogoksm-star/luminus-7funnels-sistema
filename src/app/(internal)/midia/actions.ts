"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { syncDataSource } from "@/lib/marketing/sync";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 72);
}

function redirectBack(formData: FormData, message: string) {
  const clientId = text(formData, "clientId") ?? text(formData, "selectedClientId");
  const target = clientId ? `/midia?clientId=${clientId}` : "/midia";
  const separator = target.includes("?") ? "&" : "?";
  redirect(`${target}${separator}saved=${encodeURIComponent(message)}`);
}

export async function createMarketingDataSource(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const name = text(formData, "name");
  if (!name) throw new Error("Fonte sem nome.");

  const { error } = await supabase.from("marketing_data_sources").insert({
    client_id: text(formData, "clientId"),
    name,
    source_type: text(formData, "sourceType") ?? "meta_ads_stract",
    provider: "google_sheets",
    sheet_url: text(formData, "sheetUrl"),
    sheet_tab: text(formData, "sheetTab"),
    sync_hour: text(formData, "syncHour") ?? "20:15",
    status: "active",
    notes: text(formData, "notes"),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/midia");
  redirectBack(formData, "Fonte criada");
}

export async function createMarketingCustomMetric(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const name = text(formData, "name");
  const formula = text(formData, "formula");
  if (!name || !formula) throw new Error("Metrica sem nome ou formula.");

  const { error } = await supabase.from("marketing_custom_metrics").insert({
    client_id: text(formData, "clientId") || null,
    name,
    metric_key: text(formData, "metricKey") ?? slug(name),
    formula,
    format: text(formData, "format") ?? "number",
    description: text(formData, "description"),
    status: "active",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/midia");
  redirectBack(formData, "Metrica criada");
}

export async function setDashboardMetrics(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const clientId = text(formData, "clientId");
  if (!clientId) throw new Error("Selecione um cliente para configurar as metricas.");

  const fields = formData
    .getAll("fields")
    .filter((value): value is string => typeof value === "string" && value.length > 0);

  const { error } = await supabase
    .from("marketing_dashboard_metrics")
    .upsert({ client_id: clientId, fields, updated_at: new Date().toISOString() }, { onConflict: "client_id" });

  if (error) throw new Error(error.message);
  revalidatePath("/midia");
  redirectBack(formData, `${fields.length} metricas selecionadas`);
}

export async function setCampaignTag(formData: FormData) {
  const supabase = createSupabaseAdminClient();
  const clientId = text(formData, "clientId");
  const campaignName = text(formData, "campaignName");
  if (!clientId || !campaignName) throw new Error("Classificacao sem cliente ou campanha.");

  const { error } = await supabase
    .from("marketing_campaign_tags")
    .upsert(
      {
        client_id: clientId,
        campaign_name: campaignName,
        canal: text(formData, "canal"),
        regiao: text(formData, "regiao"),
        publico: text(formData, "publico"),
        criativo: text(formData, "criativo"),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "client_id,campaign_name" },
    );

  if (error) throw new Error(error.message);
  revalidatePath("/midia");
  redirectBack(formData, "Classificacao salva");
}

export async function syncDataSourceNow(formData: FormData) {
  const dataSourceId = text(formData, "dataSourceId");
  if (!dataSourceId) throw new Error("Sync sem fonte.");

  const result = await syncDataSource({ dataSourceId, mode: "manual_button" });

  if (result.status === "failed") throw new Error(result.error ?? "Falha ao sincronizar.");

  revalidatePath("/midia");
  const message =
    result.status === "empty"
      ? "Planilha sem linhas — ultimo dado preservado"
      : `Sincronizado: ${result.rowsImported} linhas`;
  redirectBack(formData, message);
}

export async function importMetaAdsCsv(formData: FormData) {
  const dataSourceId = text(formData, "dataSourceId");
  const clientId = text(formData, "clientId");
  if (!dataSourceId || !clientId) throw new Error("Importacao sem fonte ou cliente.");

  const result = await syncDataSource({
    dataSourceId,
    clientId,
    csv: text(formData, "csv"),
    mode: "manual_csv",
  });

  if (result.status === "failed") throw new Error(result.error ?? "Falha na importacao.");

  revalidatePath("/midia");
  const message =
    result.status === "empty"
      ? "0 linhas validas — ultimo dado preservado"
      : `${result.rowsImported} linhas importadas`;
  redirectBack(formData, message);
}
