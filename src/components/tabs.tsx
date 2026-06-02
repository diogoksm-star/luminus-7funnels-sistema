"use client";

import { useState, type ReactNode } from "react";

export function Tabs({
  items,
}: {
  items: { id: string; label: string; content: ReactNode }[];
}) {
  const [active, setActive] = useState(items[0]?.id);

  return (
    <div>
      <div
        role="tablist"
        className="mb-6 flex gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1"
      >
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(item.id)}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition duration-200 ${
                isActive
                  ? "bg-[var(--gold)] text-black"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) =>
        item.id === active ? <div key={item.id}>{item.content}</div> : null,
      )}
    </div>
  );
}
