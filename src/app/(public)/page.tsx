import { redirect } from "next/navigation";

export { metadata } from "./servicos/page";

export default function HomePage() {
  redirect("/servicos");
}
