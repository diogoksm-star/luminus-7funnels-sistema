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
    <main className="min-h-screen bg-white text-neutral-950">
      {report.reports.length > 1 ? (
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 py-3 shadow-sm md:px-6">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.18em] text-neutral-400">
              Luminus Reports
            </div>
            <h1 className="text-sm font-black md:text-base">{report.client}</h1>
          </div>
          <nav className="flex flex-wrap justify-end gap-2">
            {report.reports.map((item, index) => {
              const active = item.relativePath === selectedReport.relativePath;
              const label = index === 0 ? "Relatório principal" : item.name.replace(/\.html?$/i, "");

              return (
                <a
                  key={item.relativePath}
                  href={`/r/${report.id}?file=${encodeURIComponent(item.relativePath)}`}
                  className={[
                    "rounded-full px-3 py-2 text-xs font-black transition",
                    active
                      ? "bg-neutral-950 text-white"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200",
                  ].join(" ")}
                >
                  {label}
                </a>
              );
            })}
          </nav>
        </header>
      ) : null}
      <iframe
        src={selectedReport.href}
        title={report.title}
        className={[
          "block w-full border-0 bg-white",
          report.reports.length > 1 ? "h-[calc(100vh-64px)]" : "h-screen",
        ].join(" ")}
      />
    </main>
  );
}
