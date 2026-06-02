"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  FileText,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Package,
  PanelsTopLeft,
  Rocket,
  Users,
  Search,
  Sparkles,
  SquareStack,
} from "lucide-react";
import type { ReactNode } from "react";
import { logout } from "@/app/login/actions";

const modules = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Marca", href: "/marca", icon: Sparkles },
  { label: "Ofertas", href: "/ofertas", icon: Package },
  { label: "Conteúdo", href: "/conteudo", icon: CalendarDays },
  { label: "Processos", href: "/processos", icon: ListChecks },
  { label: "Documentos", href: "/documentos", icon: FileText },
];

const operational = [
  { label: "Operacional", href: "/operacional", icon: SquareStack },
  { label: "Clientes", href: "/clientes", icon: Users },
  { label: "Projetos", href: "/projetos", icon: PanelsTopLeft },
  { label: "Entregas", href: "/entregas", icon: Rocket },
  { label: "Financeiro", href: "/financeiro", icon: CircleDollarSign },
  { label: "Midia", href: "/midia", icon: ChartNoAxesCombined },
  { label: "Relatorios", href: "/relatorios", icon: FileText },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const NavLink = ({
    label,
    href,
    icon: Icon,
  }: {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
  }) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        href={href}
        className={`mb-0.5 flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm transition duration-200 ${
          active
            ? "bg-[var(--gold-dim)] text-[var(--gold-light)]"
            : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        }`}
      >
        <Icon size={16} className={active ? "text-[var(--gold)]" : ""} />
        {label}
      </Link>
    );
  };

  return (
    <main className="relative z-[2] min-h-screen">
      <div className="grid min-h-screen grid-cols-[256px_1fr] max-xl:grid-cols-1">
        <aside className="border-r border-[var(--border)] bg-[var(--surface)] max-xl:hidden">
          <div className="flex h-16 items-center border-b border-[var(--border)] px-6">
            <Link href="/dashboard" className="flex items-center gap-3">
              <Image
                src="/brand/luminus-gold.png"
                alt="luminus"
                width={120}
                height={28}
                className="h-7 w-auto"
                priority
              />
            </Link>
          </div>

          <nav className="p-3">
            <div className="px-3 pb-2 pt-1 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-[var(--faint)]">
              Ecossistema
            </div>
            {modules.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}

            <div className="mt-6 border-t border-[var(--border)] px-3 pb-2 pt-4 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-[var(--faint)]">
              Sistema
            </div>
            {operational.map((item) => (
              <NavLink key={item.href} {...item} />
            ))}
          </nav>

          <div className="mx-6 mt-4 flex flex-col gap-3 border-t border-[var(--border)] pt-4">
            <Link
              href="/"
              className="text-xs text-[var(--muted)] transition hover:text-[var(--gold-light)]"
            >
              ← Ver site público
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="flex items-center gap-2 text-xs text-[var(--muted)] transition hover:text-[var(--gold-light)]"
              >
                <LogOut size={13} />
                Sair
              </button>
            </form>
          </div>
        </aside>

        <section className="relative">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/85 px-6 backdrop-blur">
            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
              <span className="size-1.5 rounded-full bg-[var(--gold)]" />
              Zona interna · equipe luminus
            </div>
            <div className="flex h-9 w-72 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--muted)] max-md:hidden">
              <Search size={15} />
              Buscar no ecossistema
            </div>
          </header>

          <div className="mx-auto max-w-6xl p-8 max-md:p-5">{children}</div>
        </section>
      </div>
    </main>
  );
}
