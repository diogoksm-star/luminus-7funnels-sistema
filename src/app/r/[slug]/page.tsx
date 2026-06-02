import { notFound } from "next/navigation";
import { getReportLibrary } from "@/lib/report-library";

export const dynamic = "force-dynamic";

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const library = await getReportLibrary();
  const report = library.groups.find((group) => group.id === slug);
  const primary = report?.reports[0];

  if (!report || !primary) notFound();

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
