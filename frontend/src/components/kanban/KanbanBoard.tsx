import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { useState } from "react";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";
import { updateTask } from "../../api/tasks";
import type { Status, Task } from "../../api/types";

interface KanbanBoardProps {
  projectId: number;
  statuses: Status[];
  tasks: Task[];
  onAddTask: (statusId: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onEditStatus: (status: Status) => void;
  onDeleteStatus: (status: Status) => void;
}

export function KanbanBoard({
  projectId, statuses, tasks, onAddTask, onEditTask, onDeleteTask, onEditStatus, onDeleteStatus,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragStart = (e: { active: { id: number | string } }) => {
    const task = tasks.find((t) => t.id === e.active.id);
    setActiveTask(task ?? null);
  };

  const handleDragEnd = async (e: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = e;
    if (!over) return;

    const task = tasks.find((t) => t.id === active.id);
    if (!task) return;

    // over.id is a status id (column) or task id
    let newStatusId: number | null = null;
    if (statuses.find((s) => s.id === over.id)) {
      newStatusId = over.id as number;
    } else {
      const targetTask = tasks.find((t) => t.id === over.id);
      newStatusId = targetTask?.status_id ?? null;
    }

    if (newStatusId === null || newStatusId === task.status_id) return;

    await updateTask(projectId, task.id, { status_id: newStatusId });
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-5 overflow-x-auto pb-4">
        {statuses.map((status) => (
          <KanbanColumn
            key={status.id}
            status={status}
            tasks={tasks.filter((t) => t.status_id === status.id)}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onEditStatus={onEditStatus}
            onDeleteStatus={onDeleteStatus}
          />
        ))}

        {tasks.filter((t) => t.status_id === null).length > 0 && (
          <KanbanColumn
            key={-1}
            status={{ id: -1 as unknown as number, name: "Sin estado", color: "#6b7280", order: -1, project_id: projectId }}
            tasks={tasks.filter((t) => t.status_id === null)}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
            onEditStatus={() => {}}
            onDeleteStatus={() => {}}
          />
        )}
      </div>

      <DragOverlay>
        {activeTask && (
          <TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} />
        )}
      </DragOverlay>
    </DndContext>
  );
}
