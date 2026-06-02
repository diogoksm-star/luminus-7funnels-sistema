import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { isMetricField } from "@/lib/marketing/fields";

// ---------------------------------------------------------------------------
// Normalizador luminus — fonte unica de verdade do import de midia.
// Usado tanto pelo import manual (/midia, server action) quanto pelo cron
// automatico (/api/cron/marketing-sync). Nao depende de FormData nem de
// contexto de request: recebe ids/csv e devolve um resultado serializavel.
// ---------------------------------------------------------------------------

export type SyncResult = {
  status: "success" | "empty" | "failed";
  rowsRead: number;
  rowsImported: number;
  error?: string;
};

export function parseCsv(input: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function pick(row: Record<string, string>, keys: string[]) {
  for (const key of keys) {
    const normalized = normalizeHeader(key);
    if (row[normalized]) return row[normalized];
  }
  return "";
}

function parseNumber(value: string) {
  if (!value) return 0;
  const cleaned = value
    .replace(/R\$/gi, "")
    .replace(/%/g, "")
    .replace(/\s/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const parsed = Number(cleaned.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseDate(value: string) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const trimmed = value.trim();
  const iso = new Date(trimmed);
  if (!Number.isNaN(iso.getTime())) return iso.toISOString().slice(0, 10);

  const br = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (br) {
    const year = br[3].length === 2 ? `20${br[3]}` : br[3];
    return `${year}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}`;
  }

  return new Date().toISOString().slice(0, 10);
}

export function googleSheetCsvUrl(sheetUrl: string) {
  const id = sheetUrl.match(/\/spreadsheets\/d\/([^/]+)/)?.[1];
  if (!id) return sheetUrl;
  const gid = sheetUrl.match(/[?&#]gid=(\d+)/)?.[1];
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv${gid ? `&gid=${gid}` : ""}`;
}

function tokenIncludes(token: string, patterns: string[]) {
  const normalized = normalizeHeader(token);
  return patterns.some((pattern) => normalized.includes(normalizeHeader(pattern)));
}

function inferCampaignParts(campaignName: string) {
  const tokens = Array.from(campaignName.matchAll(/\[([^\]]+)\]/g))
    .map((match) => match[1].trim())
    .filter(Boolean);
  const normalizedName = normalizeHeader(campaignName);
  const token = (patterns: string[]) => tokens.find((item) => tokenIncludes(item, patterns)) ?? "";
  // FORM e um objetivo/destino (formulario), nao um canal. Fica antes de
  // INSTAGRAM no nome, entao se estivesse na lista de canais venceria a busca
  // e o canal sairia errado. Por isso fica no objetivo, fora do canal.
  const objective = tokens.find((item) => tokenIncludes(item, ["adv", "eng", "trafego", "msg", "mensagem", "form"])) ?? "";
  const channel = token(["instagram", "facebook", "whats", "whatsapp", "messenger"]);
  const region = token(["campinas", "interior", "sao paulo", "jundiai", "sp"]);
  const gender = token(["homens", "mulheres", "homens e mulheres"]);
  const age = tokens.find((item) => /\d/.test(item) && /(\+|-)/.test(item)) ?? "";
  const audience = token(["noivas", "noivos", "seguidores", "assessoras", "casamento", "corporativo"]);
  const creative = [...tokens]
    .reverse()
    .find((item) => {
      if (item === objective || item === channel || item === region || item === gender || item === age || item === audience) return false;
      return item.length >= 4 && !tokenIncludes(item, ["evergreen", "teste", "testando"]);
    }) ?? campaignName.replace(/\[[^\]]+\]/g, "").replace(/\s+/g, " ").trim();

  return {
    tokens,
    objective: objective || (normalizedName.includes("trafego") ? "Trafego" : ""),
    channel: channel || (normalizedName.includes("instagram") ? "Instagram" : ""),
    region,
    gender,
    age,
    audience,
    creative,
  };
}

type SyncInput = {
  dataSourceId: string;
  clientId?: string | null;
  csv?: string | null;
  mode?: string;
};

export async function syncDataSource({ dataSourceId, clientId, csv, mode = "cron" }: SyncInput): Promise<SyncResult> {
  const supabase = createSupabaseAdminClient();
  const startedAt = new Date().toISOString();

  const fail = async (message: string, rowsRead = 0): Promise<SyncResult> => {
    await supabase.from("marketing_sync_runs").insert({
      source_id: dataSourceId,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "failed",
      rows_read: rowsRead,
      rows_imported: 0,
      error: message,
      metadata: { mode },
    });
    return { status: "failed", rowsRead, rowsImported: 0, error: message };
  };

  const { data: source } = await supabase
    .from("marketing_data_sources")
    .select("name,sheet_url,client_id")
    .eq("id", dataSourceId)
    .maybeSingle();

  if (!source) return fail("Fonte nao encontrada.");

  const resolvedClientId = clientId ?? source.client_id ?? null;
  if (!resolvedClientId) return fail("Fonte sem cliente vinculado.");

  const sourceName = source.name ?? "Stract / Google Sheets";
  let content = csv ?? null;
  if (!content && source.sheet_url) {
    try {
      const response = await fetch(googleSheetCsvUrl(source.sheet_url), { cache: "no-store" });
      if (!response.ok) return fail("Nao consegui baixar CSV da URL da fonte. Verifique se a planilha esta compartilhada.");
      content = await response.text();
    } catch (error) {
      return fail(`Falha ao baixar CSV: ${error instanceof Error ? error.message : "erro desconhecido"}`);
    }
  }
  if (!content) return fail("Importacao sem CSV e sem URL publica na fonte.");

  const externalAccountId = `sheet_${dataSourceId}`;
  const { data: account, error: accountError } = await supabase
    .from("ad_accounts")
    .upsert(
      {
        platform: "meta_ads",
        external_account_id: externalAccountId,
        name: sourceName,
        client_id: resolvedClientId,
      },
      { onConflict: "platform,external_account_id" },
    )
    .select("id")
    .single();

  if (accountError || !account) return fail(accountError?.message ?? "Conta Ads nao criada.");

  const parsed = parseCsv(content);
  const [headers = [], ...lines] = parsed;
  const normalizedHeaders = headers.map(normalizeHeader);
  const rows = lines.map((line) => {
    const row: Record<string, string> = {};
    normalizedHeaders.forEach((header, index) => {
      row[header] = line[index] ?? "";
    });
    return row;
  });

  // Colunas/metricas que esta planilha trouxe — alimenta a selecao do dashboard.
  const detectedFields = headers
    .map((label, index) => ({ key: normalizedHeaders[index], label }))
    .filter((field) => field.key && isMetricField(field.key));

  const payload = rows
    .map((row) => {
      const campaignName = pick(row, ["campaign name", "campaign_name", "campanha", "campaign"]) || "Campanha sem nome";
      const inferred = inferCampaignParts(campaignName);
      const date = parseDate(pick(row, ["date", "data", "day", "dia", "date_start", "created date", "reporting starts"]));
      const spend = parseNumber(pick(row, ["spend", "spend cost amount spent", "amount spent", "valor gasto", "gasto", "gastos", "investimento", "total spending"]));
      const impressions = Math.round(parseNumber(pick(row, ["impressions", "impressoes", "impressões"])));
      const clicks = Math.round(parseNumber(pick(row, ["clicks", "cliques", "link clicks", "link_clicks", "total clicks"])));
      const leads = Math.round(parseNumber(pick(row, ["action leads", "leads", "lead", "resultados", "results", "cadastros"])));
      const purchases = Math.round(parseNumber(pick(row, ["purchases", "compras", "vendas", "sales"])));
      const revenue = parseNumber(pick(row, ["action value leads", "revenue", "receita", "retorno", "purchase conversion value", "conversion value", "valor de conversao"]));

      return {
        date,
        platform: "meta_ads",
        account_id: account.id,
        campaign_external_id: pick(row, ["campaign id", "campaign_id", "id campanha"]) || null,
        campaign_name: campaignName,
        adset_external_id: pick(row, ["ad set id", "adset_id", "conjunto id"]) || null,
        adset_name: pick(row, ["ad set name", "adset_name", "conjunto de anuncios", "conjunto"]) || inferred.audience || inferred.region || null,
        ad_external_id: pick(row, ["ad id", "ad_id", "id anuncio"]) || null,
        ad_name: pick(row, ["ad name", "ad_name", "anuncio", "creative", "criativo"]) || inferred.creative || null,
        spend,
        impressions,
        clicks,
        leads,
        purchases,
        revenue,
        raw: {
          ...row,
          inferred_tokens: inferred.tokens,
          inferred_objective: inferred.objective,
          inferred_channel: inferred.channel,
          inferred_region: inferred.region,
          inferred_gender: inferred.gender,
          inferred_age: inferred.age,
          inferred_audience: inferred.audience,
          inferred_creative: inferred.creative,
          reach: parseNumber(pick(row, ["reach estimated", "reach", "alcance"])),
          frequency: parseNumber(pick(row, ["frequency", "frequencia"])),
          cost_per_result: parseNumber(pick(row, ["cost per result", "cost_per_result", "custo por resultado"])),
          result_rate: parseNumber(pick(row, ["result rate", "taxa de resultado"])),
          link_clicks: parseNumber(pick(row, ["action link clicks", "link clicks", "cliques no link"])),
        },
      };
    })
    .filter((row) => row.spend || row.impressions || row.clicks || row.leads || row.revenue);

  // Resiliencia: so substituimos os dados da conta se realmente baixamos linhas
  // validas. Planilha vazia/fora do ar nao apaga o ultimo dado bom.
  if (!payload.length) {
    await supabase.from("marketing_sync_runs").insert({
      source_id: dataSourceId,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "empty",
      rows_read: rows.length,
      rows_imported: 0,
      error: "0 linhas validas — ultimo dado preservado.",
      metadata: { mode },
    });
    await supabase
      .from("marketing_data_sources")
      .update({ last_synced_at: new Date().toISOString(), updated_at: new Date().toISOString(), detected_fields: detectedFields })
      .eq("id", dataSourceId);
    return { status: "empty", rowsRead: rows.length, rowsImported: 0 };
  }

  await supabase.from("ad_daily_metrics").delete().eq("account_id", account.id);
  const { error } = await supabase.from("ad_daily_metrics").insert(payload);

  await supabase.from("marketing_sync_runs").insert({
    source_id: dataSourceId,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
    status: error ? "failed" : "success",
    rows_read: rows.length,
    rows_imported: error ? 0 : payload.length,
    error: error?.message ?? null,
    metadata: { mode },
  });

  await supabase
    .from("marketing_data_sources")
    .update({ last_synced_at: new Date().toISOString(), updated_at: new Date().toISOString(), detected_fields: detectedFields })
    .eq("id", dataSourceId);

  if (error) return { status: "failed", rowsRead: rows.length, rowsImported: 0, error: error.message };
  return { status: "success", rowsRead: rows.length, rowsImported: payload.length };
}
