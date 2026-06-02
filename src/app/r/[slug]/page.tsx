import { notFound } from "next/navigation";
import { getReportLibrary } from "@/lib/report-library";

export const dynamic = "force-dynamic";

export default async function PublicReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ file?: string }>;
}) {
  const { slug } = await params;
  const { file } = await searchParams;
  const library = await getReportLibrary();
  const report = library.groups.find((group) => group.id === slug);
  const primary = report?.reports[0];
  const selectedReport = report?.reports.find((item) => item.relativePath === file) ?? primary;

  if (!report || !primary || !selectedReport) notFound();

  return (
    <main className="min-h-screen bg-white">
      <iframe
        src={selectedReport.href}
        title={report.title}
        className="block h-screen w-full border-0 bg-white"
      />
    </main>
  );
}
