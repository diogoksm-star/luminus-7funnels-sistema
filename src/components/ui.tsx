import Link from "next/link";
import type { ReactNode } from "react";

/* ──────────────────────────────────────────────
   Base luminus — Fase 1
   Card · Section · Eyebrow · Badge · Cta · Table · Tabs
   ────────────────────────────────────────────── */

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow inline-flex items-center gap-2">
      <span className="pulse-dot size-1.5 rounded-full bg-[var(--gold)]" />
      {children}
    </span>
  );
}

export function Section({
  label,
  title,
  description,
  children,
  className = "",
}: {
  label?: string;
  title?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`py-16 max-md:py-12 ${className}`}>
      {(label || title || description) && (
        <div className="mb-10 max-w-2xl">
          {label && <Eyebrow>{label}</Eyebrow>}
          {title && (
            <h2 className="mt-4 text-balance text-[var(--text)]">{title}</h2>
          )}
          {description && (
            <p className="mt-4 text-[var(--muted)] leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export function Card({
  children,
  className = "",
  interactive = false,
  as: As = "div",
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  as?: "div" | "article" | "li";
}) {
  return (
    <As
      className={`glass rounded-[2rem] p-6 transition duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        interactive
          ? "hover:-translate-y-1 hover:border-[var(--gold)]/40 hover:bg-white/[0.045]"
          : ""
      } ${className}`}
    >
      {children}
    </As>
  );
}

type BadgeTone = "default" | "gold" | "positive" | "warning" | "danger" | "info";

const badgeTones: Record<BadgeTone, string> = {
  default: "border-white/10 bg-white/[0.04] text-[var(--muted)]",
  gold: "border-[var(--gold)]/35 bg-[var(--gold-dim)] text-[var(--gold-light)]",
  positive: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  warning: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  danger: "border-red-500/30 bg-red-500/10 text-red-300",
  info: "border-sky-500/30 bg-sky-500/10 text-sky-300",
};

export function Badge({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: BadgeTone | string;
}) {
  const cls =
    tone in badgeTones
      ? badgeTones[tone as BadgeTone]
      : (tone as string); // permite classes legadas passadas direto
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.14em] ${cls}`}
    >
      {children}
    </span>
  );
}

export function Cta({
  children,
  href,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const base =
    "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]";
  const styles =
    variant === "primary"
      ? "bg-[var(--gold)] text-black shadow-[0_0_30px_var(--gold-glow)] hover:scale-105 hover:bg-[var(--gold-light)]"
      : "glass text-[var(--text)] hover:scale-105 hover:border-[var(--gold)]/40 hover:text-[var(--gold-light)]";
  return (
    <Link href={href} className={`${base} ${styles} ${className}`}>
      {children}
    </Link>
  );
}

export function Table({
  head,
  rows,
}: {
  head: ReactNode[];
  rows: ReactNode[][];
}) {
  return (
    <div className="glass overflow-hidden rounded-[2rem]">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-white/[0.03]">
            {head.map((h, i) => (
              <th
                key={i}
                className="px-4 py-3 font-mono text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr
              key={ri}
              className="border-b border-[var(--border)] last:border-0 hover:bg-white/[0.03]"
            >
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-3 align-top text-[var(--text)]/90">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Timeline({
  steps,
}: {
  steps: { title: string; description?: string }[];
}) {
  return (
    <ol className="relative ml-3 border-l border-[var(--border-light)]">
      {steps.map((step, i) => (
        <li key={i} className="mb-8 ml-6 last:mb-0">
          <span className="absolute -left-[7px] mt-1.5 size-3 rounded-full border-2 border-[var(--gold)] bg-[var(--bg)] shadow-[0_0_20px_var(--gold-glow)]" />
          <div className="font-display text-base font-semibold">
            {step.title}
          </div>
          {step.description && (
            <p className="mt-1 text-sm text-[var(--muted)]">
              {step.description}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-sm">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--gold)]" />
          <span className="text-[var(--text)]/90">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PageHeader({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10 border-b border-[var(--border)] pb-8">
      <Eyebrow>{label}</Eyebrow>
      <h1 className="mt-4 text-4xl max-md:text-3xl">{title}</h1>
      {description && (
        <p className="mt-3 max-w-2xl text-[var(--muted)] leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────
   Legados — usados pelas páginas operacionais (v1 fora de escopo,
   mantidas funcionando). Restilizados para o tema luminus.
   ────────────────────────────────────────────── */

export function SavedNotice({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div className="mb-8 rounded-[1.25rem] border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200">
      {message}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-white/15 bg-white/[0.025] p-6 text-sm">
      <div className="font-display text-lg font-semibold text-[var(--text)]">{title}</div>
      <p className="mt-2 leading-relaxed text-[var(--muted)]">{description}</p>
    </div>
  );
}

export const statusTone: Record<string, BadgeTone> = {
  "A fazer": "default",
  "Em produção": "info",
  "Aguardando cliente": "warning",
  Revisão: "info",
  Aprovado: "positive",
  Entregue: "positive",
  Ativo: "positive",
  Pausado: "warning",
  Previsto: "default",
  Confirmado: "info",
  Recebido: "positive",
  Atrasado: "danger",
  "Lead ativo": "info",
  Prospect: "default",
  "Cliente ativo": "positive",
  "Roteiro pronto": "info",
  Ideia: "default",
  Agendado: "positive",
};

export function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <article className="glass rounded-[1.5rem] p-4">
      <div className="text-xs text-[var(--muted)]">{label}</div>
      <div className="mt-3 font-display text-2xl font-semibold">{value}</div>
      {hint ? <div className="mt-1 text-xs text-[var(--faint)]">{hint}</div> : null}
    </article>
  );
}

export function Panel({
  title,
  action,
  href,
  icon,
  children,
}: {
  title: string;
  action?: string;
  href?: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  const actionContent = action ? (
    <span className="flex items-center gap-2 text-xs text-[var(--muted)] hover:text-white">
      {action}
      {icon}
    </span>
  ) : null;

  return (
    <section className="glass rounded-[2rem]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {href && actionContent ? <Link href={href}>{actionContent}</Link> : actionContent}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function ActionRow({
  title,
  meta,
  tone,
}: {
  title: string;
  meta: string;
  tone: "blue" | "amber" | "red";
}) {
  const color =
    tone === "blue"
      ? "bg-[var(--gold)]"
      : tone === "amber"
        ? "bg-amber-400"
        : "bg-red-500";

  return (
    <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
      <div className={`mt-1 size-2 rounded-full ${color}`} />
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="mt-1 text-xs text-[var(--muted)]">{meta}</div>
      </div>
    </div>
  );
}

export function RiskLabel({ risk }: { risk: string }) {
  const className =
    risk === "Hoje" || risk === "Atrasado"
      ? "text-amber-300"
      : risk === "Cliente"
        ? "text-sky-300"
        : "text-[var(--muted)]";

  return <span className={`text-xs ${className}`}>{risk}</span>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 rounded-full bg-[var(--surface-2)]">
      <div
        className="h-2 rounded-full bg-[var(--gold)]"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function PageIntro({ title, body }: { title: string; body: string }) {
  return (
    <div className="mb-6 max-w-3xl">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
    </div>
  );
}
