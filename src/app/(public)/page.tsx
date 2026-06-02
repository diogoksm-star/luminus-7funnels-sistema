import { headers } from "next/headers";
import ServicosPage, { metadata } from "./servicos/page";
import { getReportByHost } from "@/lib/report-library";

export { metadata };

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const host = (await headers()).get("host") ?? "";
  const report = await getReportByHost(host);
  const primary = report?.reports[0];

  if (report && primary) {
    return (
      <main className="min-h-screen bg-white">
        <iframe
          src={primary.href}
          title={report.title}
          className="block h-screen w-full border-0 bg-white"
        />
      </main>
    );
  }

  return <ServicosPage />;
}
