import { redirect } from "next/navigation";

export const metadata = {
  title: "Hub Operacional",
  description: "Central Operacional de Entregas e Projetos",
};

export default function HomePage() {
  redirect("/entregas");
}
