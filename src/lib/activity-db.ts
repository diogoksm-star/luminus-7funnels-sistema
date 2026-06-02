import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export type ActivityLogInput = {
  action: string;
  title: string;
  description?: string | null;
  entityType: string;
  entityId?: string | null;
  clientId?: string | null;
  projectId?: string | null;
  actor?: string;
  metadata?: Record<string, unknown>;
};

type ActivityLogRow = {
  id: string;
  created_at: string;
  actor: string;
  action: string;
  title: string;
  description: string | null;
  entity_type: string;
  entity_id: string | null;
  client_id: string | null;
  project_id: string | null;
};

function formatActivityDate(value: string) {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapActivity(row: ActivityLogRow) {
  return {
    id: row.id,
    createdAt: row.created_at,
    date: formatActivityDate(row.created_at),
    actor: row.actor,
    action: row.action,
    title: row.title,
    description: row.description ?? "",
    entityType: row.entity_type,
    entityId: row.entity_id,
    clientId: row.client_id,
    projectId: row.project_id,
  };
}

export async function logActivity(input: ActivityLogInput) {
  if (!hasSupabaseAdminConfig()) return;

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("activity_logs").insert({
    actor: input.actor ?? "sistema",
    action: input.action,
    title: input.title,
    description: input.description ?? null,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    client_id: input.clientId ?? null,
    project_id: input.projectId ?? null,
    metadata: input.metadata ?? {},
  });

  if (error) {
    console.warn("[activity_logs]", error.message);
  }
}

export async function getClientActivities(clientId: string) {
  if (!hasSupabaseAdminConfig()) return [];

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("activity_logs")
    .select("id,created_at,actor,action,title,description,entity_type,entity_id,client_id,project_id")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return [];
  return ((data ?? []) as ActivityLogRow[]).map(mapActivity);
}

export async function getProjectActivities(projectId: string) {
  if (!hasSupabaseAdminConfig()) return [];

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("activity_logs")
    .select("id,created_at,actor,action,title,description,entity_type,entity_id,client_id,project_id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return [];
  return ((data ?? []) as ActivityLogRow[]).map(mapActivity);
}
