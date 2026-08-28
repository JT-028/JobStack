import { KanbanBoard } from "@/components/kanban/KanbanBoard";

export default function BoardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Board</h1>
        <p className="body-sm mt-1 text-ash">Drag cards between stages as your search moves.</p>
      </div>
      <KanbanBoard />
    </div>
  );
}
