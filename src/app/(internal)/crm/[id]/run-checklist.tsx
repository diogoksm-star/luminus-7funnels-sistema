"use client";

import { useOptimistic, useTransition } from "react";
import { toggleProcessRunItem } from "@/app/(internal)/processos/[id]/actions";

type RunItem = {
  id: string;
  process_run_id: string;
  position: number;
  label: string;
  checked: boolean;
};

export function LeadRunChecklist({
  items,
  processId,
}: {
  items: RunItem[];
  processId: string;
}) {
  const [pending, startTransition] = useTransition();
  const [optimisticItems, setOptimisticItems] = useOptimistic(
    items,
    (state, payload: { id: string; checked: boolean }) =>
      state.map((item) =>
        item.id === payload.id ? { ...item, checked: payload.checked } : item,
      ),
  );

  if (!optimisticItems.length) return null;

  return (
    <div className="mt-4 space-y-2">
      {optimisticItems.map((item) => (
        <label
          key={item.id}
          className={`flex cursor-pointer items-start gap-3 rounded-[1rem] border p-3 text-xs transition ${
            item.checked
              ? "border-[var(--gold)]/30 bg-[var(--gold-dim)] text-[var(--text)]"
              : "border-white/10 bg-white/[0.025] text-[var(--muted)] hover:border-white/20"
          } ${pending ? "opacity-80" : ""}`}
        >
          <input
            data-item-id={item.id}
            type="checkbox"
            checked={item.checked}
            onChange={(event) => {
              const checked = event.target.checked;
              startTransition(async () => {
                setOptimisticItems({ id: item.id, checked });
                await toggleProcessRunItem(item.id, checked, processId);
              });
            }}
            className="mt-0.5 size-4 accent-[var(--gold)]"
          />
          <span className={item.checked ? "line-through decoration-[var(--gold)]/60" : ""}>
            {item.label}
          </span>
        </label>
      ))}
    </div>
  );
}
