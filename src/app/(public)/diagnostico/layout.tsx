import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Diagnóstico — Kaleo",
  description:
    "Responda 15 perguntas e descubra onde sua venda está vazando. Kaleo analisa gargalo, fit e qual plano FLUXO faz sentido para o seu momento.",
};

export default function DiagnosticoLayout({ children }: { children: ReactNode }) {
  return children;
}
