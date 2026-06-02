import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar · luminus",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;

  return (
    <main className="relative z-[2] flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/brand/luminus-gold.png"
            alt="luminus"
            width={132}
            height={31}
            className="h-8 w-auto"
            priority
          />
          <p className="mt-4 text-sm text-[var(--muted)]">
            Zona interna · acesso da equipe
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7">
          <LoginForm from={from ?? "/dashboard"} />
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-[var(--muted)] transition hover:text-[var(--gold-light)]"
          >
            ← Voltar ao site público
          </Link>
        </div>
      </div>
    </main>
  );
}
