import { getOperationFormOptions, getOperationsData } from "@/lib/operations-db";
import { PageHeader, SavedNotice } from "@/components/ui";
import { Kanban5W2HWorkspace } from "@/components/kanban-5w2h/Workspace";
import { updateDeliveryItem, createDeliveryItem } from "@/app/(internal)/operacional/actions";
import type { DeliveryItem } from "@/components/kanban-5w2h/types";

export const dynamic = "force-dynamic";

export default async function DeliveriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { deliveries } = await getOperationsData();
  const { clients, projects } = await getOperationFormOptions();
  const { saved } = await searchParams;

  async function handleUpdateStatus(id: string, status: string) {
    "use server";
    await updateDeliveryItem({ id, status });
  }

  async function handleSaveDelivery(item: DeliveryItem) {
    "use server";
    await updateDeliveryItem({
      id: item.id,
      title: item.title,
      owner: item.owner,
      status: item.status,
      risk: item.risk,
      dueAt: item.dueDate || "",
      note: item.note,
    });
  }

  async function handleCreateDelivery(item: Partial<DeliveryItem>) {
    "use server";
    return createDeliveryItem({
      clientId: item.clientId,
      projectId: item.projectId,
      title: item.title || "Nova entrega",
      owner: item.owner || "Diogo",
      status: item.status || "A fazer",
      risk: item.risk || "No prazo",
      dueAt: item.dueDate || "",
      note: item.note,
      type: item.type || "Implementação",
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        label="Workspace da Equipe"
        title="Quadro de Operações & Engenharia 5W2H"
        description="Alterne entre o Kanban visual estilo Trello (Diogo) e a Matriz 5W2H de Engenharia (Rafa). Totalmente customizável e sob controle da equipe."
      />

      <SavedNotice message={saved} />

      {/* Workspace Interativo: Kanban (Trello) + Matriz 5W2H (Engenharia) */}
      <Kanban5W2HWorkspace
        initialDeliveries={deliveries.map((d) => ({
          id: d.id,
          clientId: d.clientId,
          projectId: d.projectId,
          title: d.title,
          project: d.project,
          client: d.client,
          type: d.type || "Implementação",
          owner: d.owner,
          status: d.status,
          dueDate: d.dueAt || "",
          risk: d.risk || "No prazo",
          note: d.note || "",
        }))}
        clients={clients.map((c) => ({ id: c.id, name: c.name }))}
        projects={projects.map((p) => ({ id: p.id, name: p.name, client_id: p.clientId }))}
        onUpdateStatus={handleUpdateStatus}
        onSaveDelivery={handleSaveDelivery}
        onCreateDelivery={handleCreateDelivery}
      />
    </div>
  );
}
