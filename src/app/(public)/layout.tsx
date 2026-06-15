import type { ReactNode } from "react";
import Link from "next/link";
import { PublicNav } from "@/components/public-nav";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-[2] min-h-screen bg-black px-4 py-4 text-[var(--text)] max-md:px-0 max-md:py-0">
      <div className="mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-[var(--shell)] shadow-2xl ring-1 ring-white/10 max-md:rounded-none">
        <PublicNav />
        <main>{children}</main>
        <footer className="relative overflow-hidden border-t border-[var(--border)] bg-black">
          <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 font-display text-[10rem] font-bold uppercase leading-none tracking-[-0.08em] text-white/[0.05] max-md:text-[5rem]">
            luminus
          </div>
          <div className="relative mx-auto max-w-6xl px-6 py-16 max-md:px-5">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
              <div>
                <div className="eyebrow">Arquitetura de receita</div>
                <h2 className="mt-4 max-w-xl text-5xl max-md:text-4xl">
                  Descubra onde sua venda esta escapando.
                </h2>
              </div>
              <Link
                href="/aplicar"
                className="group relative inline-flex h-16 overflow-hidden rounded-full bg-[var(--gold)] px-8 font-bold text-black shadow-[0_0_30px_var(--gold-glow)] transition duration-300 hover:scale-105"
              >
                <span className="relative z-10 flex items-center">
                  Diagnosticar meu vazamento
                </span>
                <span className="absolute inset-x-0 bottom-0 h-0 bg-white transition-all duration-300 group-hover:h-full" />
              </Link>
            </div>
            <div className="mt-16 grid grid-cols-3 gap-8 border-t border-[var(--border)] pt-8 max-md:grid-cols-1">
              <div>
                <div className="font-display text-xl font-bold">luminus</div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Campanha, pagina, qualificacao e dados para negocios que ja
                  tem demanda.
                </p>
              </div>
              <div className="flex gap-5 text-sm text-[var(--muted)]">
                <Link href="/" className="hover:text-[var(--text)]">
                  Servicos
                </Link>
                <Link href="/trabalhos" className="hover:text-[var(--text)]">
                  Trabalhos
                </Link>
                <Link href="/aplicar" className="hover:text-[var(--gold-light)]">
                  Aplicar
                </Link>
              </div>
              <div className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[var(--faint)] md:text-right">
                luminus OS · 2026
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
