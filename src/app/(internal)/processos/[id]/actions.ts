"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function toggleProcessRunItem(
  itemId: string,
  checked: boolean,
  processId: string,
) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("process_run_items")
    .update({
      checked,
      checked_at: checked ? new Date().toISOString() : null,
      checked_by: checked ? "equipe" : null,
    })
    .eq("id", itemId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath(`/processos/${processId}`);
  revalidatePath("/crm");
  return { ok: true };
}

export async function updateProcessRunItem(
  itemId: string,
  processId: string,
  data: { item_owner?: string | null; item_due_at?: string | null },
) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("process_run_items")
    .update(data)
    .eq("id", itemId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/processos/${processId}`);
  return { ok: true };
}
