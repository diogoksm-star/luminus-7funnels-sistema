import { fmtCurrency, getOperationFormOptions } from "@/lib/operations-db";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  aggregateField,
  fieldFormat,
  formatFieldValue,
  isMetricField,
  isRatioField,
  parseRawNumber,
  prettifyKey,
  type FieldDef,
} from "@/lib/marketing/fields";

type RelatedClient = { name: string | null } | { name: string | null }[] | null;

type SourceRow = {
  id: string;
  created_at: string;
  client_id: string | null;
  name: string;
  source_type: string;
  provider: string | null;
  sheet_url: string | null;
  sheet_tab: string | null;
  status: string;
  sync_hour: string | null;
  last_synced_at: string | null;
  notes: string | null;
  detected_fields?: FieldDef[] | null;
  clients?: RelatedClient;
};

type AccountRelation = {
  name: string | null;
  client_id: string | null;
  clients?: RelatedClient;
};

type MetricRow = {
  id: string;
  date: string;
  platform: string;
  account_id: string | null;
  campaign_external_id: string | null;
  campaign_name: string | null;
  adset_external_id: string | null;
  adset_name: string | null;
  ad_external_id: string | null;
  ad_name: string | null;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  purchases: number;
  revenue: number;
  raw: Record<string, unknown> | null;
  ad_accounts?: AccountRelation | AccountRelation[] | null;
};

type SyncRunRow = {
  id: string;
  source_id: string | null;
  started_at: string;
  finished_at: string | null;
  status: string;
  rows_read: number;
  rows_imported: number;
  error: string | null;
};

type LeadResponseRow = {
  id: string;
  submitted_at: string | null;
  client_id: string | null;
  source_id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  campaign_name: string | null;
  ad_name: string | null;
  status: string;
  qualified: boolean;
  revenue: number;
  raw: Record<string, unknown> | null;
};

type CustomMetricRow = {
  id: string;
  client_id: string | null;
  name: string;
  metric_key: string;
  formula: string;
  format: string;
  description: string | null;
  status: string;
};

type CampaignTagRow = {
  client_id: string | null;
  campaign_name: string;
  canal: string | null;
  regiao: string | null;
  publico: string | null;
  criativo: string | null;
  objetivo: string | null;
};

type CampaignTag = {
  canal: string;
  regiao: string;
  publico: string;
  criativo: string;
  objetivo: string;
};

function tagKey(clientId: string | null | undefined, campaign: string) {
  return `${clientId ?? ""}::${campaign}`;
}

export type AdsTotals = {
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  purchases: number;
  revenue: number;
  reach: number;
  cpc: number;
  cpm: number;
  ctr: number;
  cpl: number;
  roas: number;
  pocketMoney: number;
  frequency: number;
  costPerResult: number;
  resultRate: number;
  linkClicks: number;
};

function first<T>(value: T | T[] | null | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function safeDivide(value: number, divider: number) {
  return divider > 0 ? value / divider : 0;
}

function numberFromRaw(raw: Record<string, unknown> | null, keys: string[]) {
  if (!raw) return 0;
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const parsed = Number(value.replace(/[^\d,.-]/g, "").replace(",", "."));
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
}

function formatDate(value: string | null) {
  if (!value) return "A definir";
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

function formatDateTime(value: string | null) {
  if (!value) return "Nunca";
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function calculateTotals(rows: MetricRow[]): AdsTotals {
  const totals = rows.reduce(
    (acc, row) => {
      acc.spend += Number(row.spend ?? 0);
      acc.impressions += Number(row.impressions ?? 0);
      acc.clicks += Number(row.clicks ?? 0);
      acc.leads += Number(row.leads ?? 0);
      acc.purchases += Number(row.purchases ?? 0);
      acc.revenue += Number(row.revenue ?? 0);
      acc.reach += numberFromRaw(row.raw, ["reach", "alcance", "Reach"]);
      acc.frequency += numberFromRaw(row.raw, ["frequency", "frequencia"]);
      acc.costPerResult += numberFromRaw(row.raw, ["cost_per_result"]);
      acc.resultRate += numberFromRaw(row.raw, ["result_rate"]);
      acc.linkClicks += numberFromRaw(row.raw, ["link_clicks"]);
      return acc;
    },
    {
      spend: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      purchases: 0,
      revenue: 0,
      reach: 0,
      frequency: 0,
      costPerResult: 0,
      resultRate: 0,
      linkClicks: 0,
    },
  );
  const rowsWithFrequency = rows.filter((row) => numberFromRaw(row.raw, ["frequency", "frequencia"]) > 0).length;

  return {
    ...totals,
    frequency: rowsWithFrequency ? totals.frequency / rowsWithFrequency : safeDivide(totals.impressions, totals.reach),
    costPerResult: safeDivide(totals.spend, totals.leads || totals.purchases),
    resultRate: safeDivide((totals.leads || totals.purchases) * 100, totals.impressions),
    cpc: safeDivide(totals.spend, totals.clicks),
    cpm: safeDivide(totals.spend * 1000, totals.impressions),
    ctr: safeDivide(totals.clicks * 100, totals.impressions),
    cpl: safeDivide(totals.spend, totals.leads),
    roas: safeDivide(totals.revenue, totals.spend),
    pocketMoney: totals.revenue - totals.spend,
  };
}

function fallbackMetrics(): MetricRow[] {
  return [
    {
      id: "demo-1",
      date: "2026-05-24",
      platform: "meta_ads",
      account_id: "demo",
      campaign_external_id: "c1",
      campaign_name: "Fluxo Consultivo / Prospeccao",
      adset_external_id: "a1",
      adset_name: "Interesses autoridade",
      ad_external_id: "ad1",
      ad_name: "Criativo Diagnostico",
      spend: 760,
      impressions: 42200,
      clicks: 940,
      leads: 41,
      purchases: 3,
      revenue: 8400,
      raw: {
        reach: 28700,
        frequency: 1.47,
        inferred_channel: "Instagram",
        inferred_region: "Campinas",
        inferred_audience: "Noivas",
        inferred_creative: "Criativo Diagnostico",
        source: "demo",
      },
    },
    {
      id: "demo-2",
      date: "2026-05-25",
      platform: "meta_ads",
      account_id: "demo",
      campaign_external_id: "c2",
      campaign_name: "7Funnels / Remarketing",
      adset_external_id: "a2",
      adset_name: "Engajados 30d",
      ad_external_id: "ad2",
      ad_name: "Prova Social Operacao",
      spend: 430,
      impressions: 21800,
      clicks: 610,
      leads: 29,
      purchases: 2,
      revenue: 5600,
      raw: {
        reach: 15300,
        frequency: 1.42,
        inferred_channel: "Instagram",
        inferred_region: "Sao Paulo",
        inferred_audience: "Seguidores",
        inferred_creative: "Prova Social Operacao",
        source: "demo",
      },
    },
    {
      id: "demo-3",
      date: "2026-05-26",
      platform: "meta_ads",
      account_id: "demo",
      campaign_external_id: "c1",
      campaign_name: "Fluxo Consultivo / Prospeccao",
      adset_external_id: "a1",
      adset_name: "Lookalike compradores",
      ad_external_id: "ad3",
      ad_name: "Oferta Mapa de Receita",
      spend: 920,
      impressions: 51100,
      clicks: 1180,
      leads: 53,
      purchases: 5,
      revenue: 14100,
      raw: {
        reach: 34200,
        frequency: 1.49,
        inferred_channel: "WhatsApp",
        inferred_region: "Interior",
        inferred_audience: "Noivos",
        inferred_creative: "Oferta Mapa de Receita",
        source: "demo",
      },
    },
  ];
}

function fallbackCustomMetrics(): CustomMetricRow[] {
  return [
    {
      id: "custom-pocket",
      client_id: null,
      name: "Dinheiro no bolso",
      metric_key: "dinheiro_no_bolso",
      formula: "retorno - gasto",
      format: "currency",
      description: "Receita atribuida menos investimento.",
      status: "active",
    },
    {
      id: "custom-cpl",
      client_id: null,
      name: "Custo por lead",
      metric_key: "cpl",
      formula: "gasto / leads",
      format: "currency",
      description: "Investimento dividido por leads.",
      status: "active",
    },
  ];
}

function metricContext(totals: AdsTotals) {
  return {
    spend: totals.spend,
    gasto: totals.spend,
    investimento: totals.spend,
    revenue: totals.revenue,
    receita: totals.revenue,
    retorno: totals.revenue,
    leads: totals.leads,
    clicks: totals.clicks,
    cliques: totals.clicks,
    impressions: totals.impressions,
    impressoes: totals.impressions,
    purchases: totals.purchases,
    vendas: totals.purchases,
    cpc: totals.cpc,
    cpm: totals.cpm,
    ctr: totals.ctr,
    cpl: totals.cpl,
    roas: totals.roas,
    dinheiro_no_bolso: totals.pocketMoney,
    alcance: totals.reach,
    frequencia: totals.frequency,
    link_clicks: totals.linkClicks,
  };
}

export function evaluateCustomMetric(formula: string, totals: AdsTotals) {
  const context = metricContext(totals);
  let expression = formula.toLowerCase();

  for (const [key, value] of Object.entries(context).sort((a, b) => b[0].length - a[0].length)) {
    expression = expression.replace(new RegExp(`\\b${key}\\b`, "g"), String(value));
  }

  if (!/^[\d+\-*/().\s]+$/.test(expression)) return null;

  try {
    const result = Function(`"use strict"; return (${expression});`)();
    return typeof result === "number" && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function formatMetricValue(value: number | null, format: string) {
  if (value === null) return "Formula invalida";
  if (format === "currency") return fmtCurrency(value);
  if (format === "percent") return `${value.toFixed(1)}%`;
  if (format === "ratio") return `${value.toFixed(2)}x`;
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(value);
}

function addTotals<T extends object>(current: (AdsTotals & T) | undefined, value: AdsTotals, extra: T) {
  const base = current ?? {
    ...extra,
    spend: 0,
    impressions: 0,
    clicks: 0,
    leads: 0,
    purchases: 0,
    revenue: 0,
    reach: 0,
    frequency: 0,
    costPerResult: 0,
    resultRate: 0,
    linkClicks: 0,
    cpc: 0,
    cpm: 0,
    ctr: 0,
    cpl: 0,
    roas: 0,
    pocketMoney: 0,
  };

  const next = {
    ...base,
    spend: base.spend + value.spend,
    impressions: base.impressions + value.impressions,
    clicks: base.clicks + value.clicks,
    leads: base.leads + value.leads,
    purchases: base.purchases + value.purchases,
    revenue: base.revenue + value.revenue,
    reach: base.reach + value.reach,
    frequency: base.frequency + value.frequency,
    costPerResult: 0,
    resultRate: 0,
    linkClicks: base.linkClicks + value.linkClicks,
  };

  return {
    ...next,
    frequency: safeDivide(next.impressions, next.reach),
    costPerResult: safeDivide(next.spend, next.leads || next.purchases),
    resultRate: safeDivide((next.leads || next.purchases) * 100, next.impressions),
    cpc: safeDivide(next.spend, next.clicks),
    cpm: safeDivide(next.spend * 1000, next.impressions),
    ctr: safeDivide(next.clicks * 100, next.impressions),
    cpl: safeDivide(next.spend, next.leads),
    roas: safeDivide(next.revenue, next.spend),
    pocketMoney: next.revenue - next.spend,
  };
}

export async function getAdsDashboardData(clientId?: string) {
  const formOptions = await getOperationFormOptions();

  if (!hasSupabaseAdminConfig()) {
    const metrics = fallbackMetrics();
    const totals = calculateTotals(metrics);
    return buildAdsView({
      rows: metrics,
      campaignTags: new Map(),
      selectedMetricKeys: [],
      sources: [],
      syncRuns: [],
      leadResponses: [],
      customMetrics: fallbackCustomMetrics(),
      clients: formOptions.clients,
      selectedClientId: clientId ?? "",
      source: "demo",
      totals,
    });
  }

  const supabase = createSupabaseAdminClient();
  const sourceFilter = supabase
    .from("marketing_data_sources")
    .select("id,created_at,client_id,name,source_type,provider,sheet_url,sheet_tab,status,sync_hour,last_synced_at,notes,detected_fields,clients(name)")
    .order("created_at", { ascending: false });

  if (clientId) sourceFilter.eq("client_id", clientId);

  const metricFilter = supabase
    .from("ad_daily_metrics")
    .select("id,date,platform,account_id,campaign_external_id,campaign_name,adset_external_id,adset_name,ad_external_id,ad_name,spend,impressions,clicks,leads,purchases,revenue,raw,ad_accounts(name,client_id,clients(name))")
    .order("date", { ascending: true });

  const leadFilter = supabase
    .from("marketing_lead_responses")
    .select("id,submitted_at,client_id,source_id,name,email,phone,campaign_name,ad_name,status,qualified,revenue,raw")
    .order("submitted_at", { ascending: false })
    .limit(50);

  if (clientId) leadFilter.eq("client_id", clientId);

  const customFilter = supabase
    .from("marketing_custom_metrics")
    .select("id,client_id,name,metric_key,formula,format,description,status")
    .neq("status", "archived")
    .order("created_at", { ascending: false });

  if (clientId) customFilter.or(`client_id.is.null,client_id.eq.${clientId}`);

  const tagsFilter = supabase
    .from("marketing_campaign_tags")
    .select("client_id,campaign_name,canal,regiao,publico,criativo,objetivo");

  if (clientId) tagsFilter.eq("client_id", clientId);

  const metricsCfgFilter = supabase
    .from("marketing_dashboard_metrics")
    .select("client_id,fields");

  if (clientId) metricsCfgFilter.eq("client_id", clientId);

  const [sourcesRes, metricsRes, leadsRes, customRes, runsRes, tagsRes, metricsCfgRes] = await Promise.all([
    sourceFilter,
    metricFilter,
    leadFilter,
    customFilter,
    supabase
      .from("marketing_sync_runs")
      .select("id,source_id,started_at,finished_at,status,rows_read,rows_imported,error")
      .order("started_at", { ascending: false })
      .limit(8),
    tagsFilter,
    metricsCfgFilter,
  ]);

  if (sourcesRes.error || metricsRes.error || leadsRes.error || customRes.error || runsRes.error) {
    const metrics = fallbackMetrics();
    const totals = calculateTotals(metrics);
    return buildAdsView({
      rows: metrics,
      campaignTags: new Map(),
      selectedMetricKeys: [],
      sources: [],
      syncRuns: [],
      leadResponses: [],
      customMetrics: fallbackCustomMetrics(),
      clients: formOptions.clients,
      selectedClientId: clientId ?? "",
      source: "demo",
      totals,
    });
  }

  const rows = ((metricsRes.data ?? []) as unknown as MetricRow[]).filter((row) => {
    if (!clientId) return true;
    return first(row.ad_accounts)?.client_id === clientId;
  });
  const viewRows = rows.length ? rows : fallbackMetrics();
  const totals = calculateTotals(viewRows);

  const campaignTags = new Map<string, CampaignTag>();
  for (const tag of (tagsRes.data ?? []) as CampaignTagRow[]) {
    campaignTags.set(tagKey(tag.client_id, tag.campaign_name), {
      canal: tag.canal ?? "",
      regiao: tag.regiao ?? "",
      publico: tag.publico ?? "",
      criativo: tag.criativo ?? "",
      objetivo: tag.objetivo ?? "",
    });
  }

  const cfgRows = (metricsCfgRes.data ?? []) as { client_id: string | null; fields: string[] | null }[];
  const selectedMetricKeys = Array.from(
    new Set(cfgRows.flatMap((cfg) => (Array.isArray(cfg.fields) ? cfg.fields : []))),
  );

  return buildAdsView({
    rows: viewRows,
    campaignTags,
    selectedMetricKeys,
    sources: (sourcesRes.data ?? []) as unknown as SourceRow[],
    syncRuns: (runsRes.data ?? []) as SyncRunRow[],
    leadResponses: (leadsRes.data ?? []) as LeadResponseRow[],
    customMetrics: ((customRes.data ?? []) as CustomMetricRow[]).length
      ? ((customRes.data ?? []) as CustomMetricRow[])
      : fallbackCustomMetrics(),
    clients: formOptions.clients,
    selectedClientId: clientId ?? "",
    source: rows.length ? "supabase" : "demo",
    totals,
  });
}

function buildAdsView({
  rows,
  campaignTags,
  selectedMetricKeys,
  sources,
  syncRuns,
  leadResponses,
  customMetrics,
  clients,
  selectedClientId,
  source,
  totals,
}: {
  rows: MetricRow[];
  campaignTags: Map<string, CampaignTag>;
  selectedMetricKeys: string[];
  sources: SourceRow[];
  syncRuns: SyncRunRow[];
  leadResponses: LeadResponseRow[];
  customMetrics: CustomMetricRow[];
  clients: { id: string; name: string; product: string; status: string }[];
  selectedClientId: string;
  source: "supabase" | "demo";
  totals: AdsTotals;
}) {
  // ---- Metricas dinamicas ---------------------------------------------------
  // Campos disponiveis = colunas detectadas nas fontes; fallback = chaves do raw.
  const detected = new Map<string, string>();
  for (const src of sources) {
    for (const field of src.detected_fields ?? []) {
      if (field?.key && isMetricField(field.key)) detected.set(field.key, field.label || prettifyKey(field.key));
    }
  }
  if (!detected.size) {
    for (const row of rows) {
      for (const key of Object.keys(row.raw ?? {})) {
        if (isMetricField(key)) detected.set(key, prettifyKey(key));
      }
    }
  }
  const availableFields: FieldDef[] = Array.from(detected.entries()).map(([key, label]) => ({ key, label }));
  const selectedFields: FieldDef[] = selectedMetricKeys
    .filter((key) => detected.has(key))
    .map((key) => ({ key, label: detected.get(key) ?? prettifyKey(key) }));

  const rawValue = (row: MetricRow, key: string) => parseRawNumber(row.raw?.[key]);

  // Remove campanhas sem metricas selecionadas (ex.: fora do periodo, tudo zero).
  const activeRows = selectedFields.length
    ? rows.filter((row) => selectedFields.some((field) => rawValue(row, field.key) !== 0))
    : rows;
  const viewRows = activeRows.length ? activeRows : rows;
  const byCampaign = new Map<string, AdsTotals & { name: string }>();
  const byDate = new Map<string, AdsTotals & { date: string }>();
  const byAd = new Map<string, AdsTotals & { name: string; campaign: string }>();
  const byAudience = new Map<string, AdsTotals & { name: string; detail: string }>();
  const byCreative = new Map<string, AdsTotals & { name: string; campaign: string; audience: string }>();
  const byChannel = new Map<string, AdsTotals & { name: string }>();
  const byRegion = new Map<string, AdsTotals & { name: string }>();
  const classifications = new Map<string, { campaign: string; clientId: string; canal: string; regiao: string; publico: string; criativo: string }>();

  for (const row of viewRows) {
    const campaign = row.campaign_name ?? "Campanha sem nome";
    const rowClientId = first(row.ad_accounts)?.client_id ?? "";
    const tag = campaignTags.get(tagKey(rowClientId, campaign));
    const ad = row.ad_name ?? "Anuncio sem nome";
    // Classificacao manual manda. So cai em fallback inferido quando nao ha tag
    // (mantem o demo bonito; em dados reais sem tag mostra "Nao classificado").
    const audience = tag?.publico || String(row.raw?.inferred_audience || "") || "Nao classificado";
    const region = tag?.regiao || String(row.raw?.inferred_region || "") || "Nao classificado";
    const channel = tag?.canal || String(row.raw?.inferred_channel || "") || "Nao classificado";
    const creative = tag?.criativo || String(row.raw?.inferred_creative || row.ad_name || "") || "Nao classificado";
    const date = row.date;
    const single = calculateTotals([row]);

    if (!classifications.has(campaign)) {
      classifications.set(campaign, {
        campaign,
        clientId: rowClientId,
        canal: tag?.canal ?? "",
        regiao: tag?.regiao ?? "",
        publico: tag?.publico ?? "",
        criativo: tag?.criativo ?? "",
      });
    }

    byCampaign.set(campaign, addTotals(byCampaign.get(campaign), single, { name: campaign }));
    byDate.set(date, addTotals(byDate.get(date), single, { date }));
    byAd.set(ad, addTotals(byAd.get(ad), single, { name: ad, campaign }));
    byAudience.set(audience, addTotals(byAudience.get(audience), single, { name: audience, detail: `${region} / ${channel}` }));
    byCreative.set(creative, addTotals(byCreative.get(creative), single, { name: creative, campaign, audience }));
    byChannel.set(channel, addTotals(byChannel.get(channel), single, { name: channel }));
    byRegion.set(region, addTotals(byRegion.get(region), single, { name: region }));
  }

  const campaigns = Array.from(byCampaign.values()).sort((a, b) => b.spend - a.spend);
  const daily = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  const ads = Array.from(byAd.values()).sort((a, b) => b.leads - a.leads);
  const audiences = Array.from(byAudience.values()).sort((a, b) => b.spend - a.spend);
  const creatives = Array.from(byCreative.values()).sort((a, b) => b.leads - a.leads);
  const channels = Array.from(byChannel.values()).sort((a, b) => b.spend - a.spend);
  const regions = Array.from(byRegion.values()).sort((a, b) => b.spend - a.spend);

  // ---- Cards e tabela a partir das metricas selecionadas --------------------
  const metricCards = selectedFields.map((field) => {
    const value = aggregateField(field.key, viewRows.map((row) => rawValue(row, field.key)));
    return {
      key: field.key,
      label: field.label,
      value: formatFieldValue(value, fieldFormat(field.key)),
      hint: isRatioField(field.key) ? "media das campanhas" : "total",
    };
  });

  const rowsByCampaign = new Map<string, MetricRow[]>();
  for (const row of viewRows) {
    const campaign = row.campaign_name ?? "Campanha sem nome";
    const list = rowsByCampaign.get(campaign) ?? [];
    list.push(row);
    rowsByCampaign.set(campaign, list);
  }
  const campaignMetricsColumns = selectedFields.map((field) => field.label);
  const campaignMetricsRows = Array.from(rowsByCampaign.entries())
    .map(([campaign, campaignRows]) => ({
      campaign,
      spend: campaignRows.reduce((acc, row) => acc + Number(row.spend ?? 0), 0),
      values: selectedFields.map((field) =>
        formatFieldValue(aggregateField(field.key, campaignRows.map((row) => rawValue(row, field.key))), fieldFormat(field.key)),
      ),
    }))
    .sort((a, b) => b.spend - a.spend);

  return {
    source,
    selectedClientId,
    clients,
    rowsCount: viewRows.length,
    totals,
    availableFields,
    selectedMetricKeys,
    metricCards,
    campaignMetricsColumns,
    campaignMetricsRows,
    cards: [
      { label: "Investimento", value: fmtCurrency(totals.spend), hint: "Gasto Meta/Stract" },
      { label: "Receita atribuida", value: fmtCurrency(totals.revenue), hint: `${totals.roas.toFixed(2)}x ROAS` },
      { label: "Leads", value: String(totals.leads), hint: `${fmtCurrency(totals.cpl)} CPL` },
      { label: "Dinheiro no bolso", value: fmtCurrency(totals.pocketMoney), hint: "Retorno - gasto" },
      { label: "CTR", value: `${totals.ctr.toFixed(2)}%`, hint: `${fmtCurrency(totals.cpc)} CPC` },
      { label: "CPM", value: fmtCurrency(totals.cpm), hint: `${totals.impressions.toLocaleString("pt-BR")} impressoes` },
      { label: "Alcance", value: totals.reach.toLocaleString("pt-BR"), hint: `${totals.frequency.toFixed(2)} frequencia` },
      { label: "Cliques link", value: totals.linkClicks.toLocaleString("pt-BR"), hint: `${totals.resultRate.toFixed(2)}% taxa resultado` },
    ],
    campaigns: campaigns.map((campaign) => ({
      ...campaign,
      cpl: safeDivide(campaign.spend, campaign.leads),
      roas: safeDivide(campaign.revenue, campaign.spend),
    })),
    campaignClassifications: Array.from(classifications.values())
      .map((item) => {
        const spend = byCampaign.get(item.campaign)?.spend ?? 0;
        return { ...item, spend };
      })
      .sort((a, b) => b.spend - a.spend),
    daily: daily.map((item) => ({ ...item, label: formatDate(item.date) })),
    ads: ads.slice(0, 8).map((ad) => ({
      ...ad,
      cpl: safeDivide(ad.spend, ad.leads),
      roas: safeDivide(ad.revenue, ad.spend),
    })),
    audiences: audiences.map((audience) => ({
      ...audience,
      cpl: safeDivide(audience.spend, audience.leads),
      roas: safeDivide(audience.revenue, audience.spend),
    })),
    creatives: creatives.slice(0, 12).map((creative) => ({
      ...creative,
      cpl: safeDivide(creative.spend, creative.leads),
      roas: safeDivide(creative.revenue, creative.spend),
    })),
    channels: channels.map((channel) => ({
      ...channel,
      cpl: safeDivide(channel.spend, channel.leads),
      roas: safeDivide(channel.revenue, channel.spend),
    })),
    regions: regions.map((region) => ({
      ...region,
      cpl: safeDivide(region.spend, region.leads),
      roas: safeDivide(region.revenue, region.spend),
    })),
    rawRows: viewRows.slice(-30).reverse().map((row) => ({
      id: row.id,
      date: formatDate(row.date),
      campaign: row.campaign_name ?? "Campanha sem nome",
      audience: String(row.raw?.inferred_audience || row.adset_name || "Sem publico"),
      creative: String(row.raw?.inferred_creative || row.ad_name || "Sem criativo"),
      channel: String(row.raw?.inferred_channel || row.platform),
      region: String(row.raw?.inferred_region || "Sem regiao"),
      spend: row.spend,
      reach: numberFromRaw(row.raw, ["reach"]),
      frequency: numberFromRaw(row.raw, ["frequency"]),
      impressions: row.impressions,
      clicks: row.clicks,
      linkClicks: numberFromRaw(row.raw, ["link_clicks"]),
      leads: row.leads,
      cpc: safeDivide(row.spend, row.clicks),
      cpm: safeDivide(row.spend * 1000, row.impressions),
      ctr: safeDivide(row.clicks * 100, row.impressions),
      cpl: safeDivide(row.spend, row.leads),
    })),
    sources: sources.map((sourceItem) => ({
      id: sourceItem.id,
      name: sourceItem.name,
      clientId: sourceItem.client_id ?? "",
      client: first(sourceItem.clients)?.name ?? "Sem cliente",
      sourceType: sourceItem.source_type,
      provider: sourceItem.provider ?? "google_sheets",
      sheetUrl: sourceItem.sheet_url ?? "",
      sheetTab: sourceItem.sheet_tab ?? "",
      status: sourceItem.status,
      syncHour: sourceItem.sync_hour ?? "20:00",
      lastSyncedAt: formatDateTime(sourceItem.last_synced_at),
      notes: sourceItem.notes ?? "",
    })),
    syncRuns: syncRuns.map((run) => ({
      id: run.id,
      sourceId: run.source_id,
      status: run.status,
      rowsRead: run.rows_read,
      rowsImported: run.rows_imported,
      startedAt: formatDateTime(run.started_at),
      error: run.error,
    })),
    leadResponses: leadResponses.map((lead) => ({
      id: lead.id,
      submittedAt: formatDateTime(lead.submitted_at),
      name: lead.name ?? "Lead sem nome",
      email: lead.email ?? "",
      phone: lead.phone ?? "",
      campaign: lead.campaign_name ?? "Sem campanha",
      ad: lead.ad_name ?? "Sem anuncio",
      status: lead.status,
      qualified: lead.qualified,
      revenue: lead.revenue,
    })),
    customMetrics: customMetrics.map((metric) => {
      const value = evaluateCustomMetric(metric.formula, totals);
      return {
        id: metric.id,
        name: metric.name,
        key: metric.metric_key,
        formula: metric.formula,
        format: metric.format,
        value,
        displayValue: formatMetricValue(value, metric.format),
        description: metric.description ?? "",
      };
    }),
  };
}

export { fmtCurrency };
