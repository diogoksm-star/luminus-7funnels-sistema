import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { syncDataSource } from "@/lib/marketing/sync";

// Disparado pelo Vercel Cron (ver vercel.json). A Vercel envia automaticamente
// o header Authorization: Bearer <CRON_SECRET> quando a env CRON_SECRET existe.
// Tambem aceita disparo manual com o mesmo header (debug / re-sync sob demanda).

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: sources, error } = await supabase
    .from("marketing_data_sources")
    .select("id,name")
    .eq("status", "active");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = [];
  for (const source of sources ?? []) {
    try {
      const result = await syncDataSource({ dataSourceId: source.id, mode: "cron" });
      results.push({ source: source.name, ...result });
    } catch (cause) {
      results.push({
        source: source.name,
        status: "failed" as const,
        rowsRead: 0,
        rowsImported: 0,
        error: cause instanceof Error ? cause.message : "erro desconhecido",
      });
    }
  }

  return NextResponse.json({
    ranAt: new Date().toISOString(),
    sources: results.length,
    results,
  });
}
