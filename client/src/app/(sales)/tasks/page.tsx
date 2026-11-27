"use client";

import { useAuth } from "@/context/AuthContext";
import { KanbanBoard } from "@/components/sales/KanbanBoard";

export default function SalesTasksPage() {
  // Adjust if your AuthContext exposes the role differently
  const { token, user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-blue-700">
          My Tasks
        </h1>

        <p className="text-sm text-muted-foreground">
          Add your todos and drag them across the board as you work.
        </p>
      </div>

      <KanbanBoard token={token} />
    </div>
  );
}