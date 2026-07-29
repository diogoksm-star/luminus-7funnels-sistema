"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { label: "Servicos", href: "/" },
  { label: "FUNDACAO", href: "/fundacao" },
  { label: "Trabalhos", href: "/trabalhos" },
];

export function PublicNav() {
  const pathname = usePathname();

  return (
    <header className="absolute inset-x-0 top-0 z-30 px-6 py-6 max-md:px-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-[var(--gold)] text-sm font-black text-black shadow-[0_0_30px_var(--gold-glow)]">
            L
          </span>
          <Image
            src="/brand/luminus-gold.png"
            alt="luminus"
            width={116}
            height={28}
            className="h-6 w-auto max-sm:hidden"
            priority
          />
        </Link>

        <nav className="glass rounded-full p-1 max-sm:hidden">
          <div className="flex items-center gap-1">
            {links.map((link) => {
              const active =
                pathname === link.href ||
                (link.href === "/" && pathname === "/servicos");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm transition duration-300 ${
                    active
                      ? "bg-white/[0.08] text-[var(--text)]"
                      : "text-white/70 hover:text-[var(--text)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-[var(--muted)] lg:flex">
            <span className="pulse-dot size-1.5 rounded-full bg-[var(--gold)]" />
            Operacao ativa
          </div>
          <Link
            href="/aplicar"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black transition duration-300 hover:scale-105 hover:bg-[var(--gold)]"
          >
            Aplicar
          </Link>
        </div>
      </div>
    </header>
  );
}
