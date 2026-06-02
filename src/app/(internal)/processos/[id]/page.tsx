import { notFound } from "next/navigation";
import { getOperationFormOptions } from "@/lib/operations-db";
import { getProcessRuns, getProcessHistoryView, getProcessTemplate } from "@/lib/process-db";
import { ProcessDetail } from "./process-detail";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ saved?: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const process = await getProcessTemplate(id);
  return {
    title: process ? `${process.title} | Processos` : "Processo",
  };
}

export default async function ProcessPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = searchParams ? await searchParams : {};
  const saved = query.saved;
  const process = await getProcessTemplate(id);
  if (!process) notFound();

  return (
    <ProcessDetail
      process={process}
      executions={await getProcessRuns(id)}
      history={getProcessHistoryView(id)}
      formOptions={await getOperationFormOptions()}
      saved={saved}
    />
  );
}
