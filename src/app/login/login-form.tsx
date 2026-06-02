"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ from }: { from: string }) {
  const [state, formAction, pending] = useActionState(login, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="from" value={from} />

      <div>
        <label
          htmlFor="username"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]"
        >
          Usuário
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          autoFocus
          className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold-dim)]"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)]"
        >
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold-dim)]"
        />
      </div>

      {state?.error && (
        <p className="text-sm text-[var(--danger,#e5484d)]">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 h-11 w-full rounded-lg bg-[var(--gold)] text-sm font-semibold text-black transition hover:bg-[var(--gold-light)] disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
