import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const input = loadTs("src/lib/delivery-input.ts");
test("Portuguese statuses and risks preserve database enum values", () => {
  assert.equal(input.deliveryStatus("Em produção"), "in_progress");
  assert.equal(input.deliveryStatus("Em producao"), "in_progress");
  assert.equal(input.deliveryStatus("Revisão"), "review");
  assert.equal(input.deliveryStatus("Entregue"), "done");
  assert.equal(input.deliveryRisk("Atrasado"), "late");
  assert.throws(() => input.deliveryStatus("unknown"));
  assert.throws(() => input.deliveryRisk("unknown"));
});
test("dates reject display labels and invalid calendar dates", () => {
  assert.equal(input.deliveryDate("2026-12-16"), "2026-12-16");
  for (const value of ["Hoje", "16 Dez", "", "2026-02-30"]) {
    assert.throws(() => input.deliveryDate(value));
  }
});
test("structured notes retain 5W2H, docs and plain text", () => {
  const notes = loadTs("src/components/kanban-5w2h/types.ts");
  const raw = notes.serializeNote5W2H("Contexto", { what: "Entrega", why: "Motivo" }, { docs: "# Briefing" });
  const parsed = notes.parseNote5W2H(raw);
  assert.equal(parsed.fiveWTwoH.why, "Motivo");
  assert.equal(parsed.docs, "# Briefing");
  assert.equal(parsed.noteText, "Contexto");
  assert.equal(notes.parseNote5W2H("Nota antiga").noteText, "Nota antiga");
});
test("new delivery mutations reject missing sessions before accessing storage", async () => {
  const actions = loadTs("src/app/(internal)/operacional/actions.ts", {
    "next/cache": { revalidatePath() {} }, "next/navigation": {},
    "next/headers": { cookies: async () => ({ get: () => undefined }) },
    "@/lib/auth": { SESSION_COOKIE: "luminus_session", verifySession: async () => null },
    "@/lib/delivery-input": input,
    "@/lib/activity-db": {}, "@/lib/process-workspace": {},
    "@/lib/supabase/server": { createSupabaseAdminClient() { throw new Error("Storage must not be reached"); } },
  });
  await assert.rejects(actions.updateDeliveryItem({ id: "id", status: "Entregue" }), /Sessão inválida/);
  await assert.rejects(actions.createDeliveryItem({}), /Sessão inválida/);
});
test("authenticated updates persist canonical values and fail visibly on storage errors", async () => {
  let patch;
  let fail = false;
  const actions = loadTs("src/app/(internal)/operacional/actions.ts", {
    "next/cache": { revalidatePath() {} }, "next/navigation": {},
    "next/headers": { cookies: async () => ({ get: () => ({ value: "valid" }) }) },
    "@/lib/auth": { SESSION_COOKIE: "luminus_session", verifySession: async () => ({ user: "team" }) },
    "@/lib/delivery-input": input,
    "@/lib/activity-db": {}, "@/lib/process-workspace": {},
    "@/lib/supabase/server": { createSupabaseAdminClient: () => ({ from: () => ({
      update(value) { patch = value; return { eq: () => ({ select: () => ({ single: async () => ({ error: fail ? { message: "offline" } : null }) }) }) }; },
    }) }) },
  });
  await actions.updateDeliveryItem({ id: "existing-id", title: "Entrega", status: "Revisão", risk: "No prazo", dueAt: "2026-12-20" });
  assert.equal(patch.status, "review");
  assert.equal(patch.risk, "on_track");
  assert.equal(patch.title, "Entrega");
  assert.equal(patch.due_at, "2026-12-20");
  fail = true;
  await assert.rejects(actions.updateDeliveryItem({ id: "existing-id", status: "Entregue" }), /offline/);
});
