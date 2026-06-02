import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type NoteRow = {
  id: string;
  created_at: string;
  author: string;
  body: string;
  note_type: string;
  client_id: string | null;
  project_id: string | null;
};

function formatNoteDate(value: string) {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapNote(row: NoteRow) {
  return {
    id: row.id,
    date: formatNoteDate(row.created_at),
    author: row.author,
    body: row.body,
    type: row.note_type,
    clientId: row.client_id,
    projectId: row.project_id,
  };
}

export async function getClientNotes(clientId: string) {
  if (!hasSupabaseAdminConfig()) return [];

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("operation_notes")
    .select("id,created_at,author,body,note_type,client_id,project_id")
    .eq("client_id", clientId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return [];
  return ((data ?? []) as NoteRow[]).map(mapNote);
}

export async function getProjectNotes(projectId: string) {
  if (!hasSupabaseAdminConfig()) return [];

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("operation_notes")
    .select("id,created_at,author,body,note_type,client_id,project_id")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return [];
  return ((data ?? []) as NoteRow[]).map(mapNote);
}
