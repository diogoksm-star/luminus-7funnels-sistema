import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Aplicar",
  description:
    "Aplicacao luminus: poucos minutos para entendermos seu momento. Trabalhamos com poucos negocios por vez e selecionamos por encaixe.",
};

export default function AplicarLayout({ children }: { children: ReactNode }) {
  return children;
}
