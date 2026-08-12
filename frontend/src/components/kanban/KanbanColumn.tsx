import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { TaskCard } from "./TaskCard";
import type { Status, Task } from "../../api/types";

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  onAddTask: (statusId: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onEditStatus: (status: Status) => void;
  onDeleteStatus: (status: Status) => void;
}

export function KanbanColumn({
  status, tasks, onAddTask, onEditTask, onDeleteTask, onEditStatus, onDeleteStatus,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status.id });

  return (
    <div className="flex flex-col w-72 shrink-0">
      <div
        className="flex items-center justify-between mb-3 px-1 group"
      >
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: status.color }}
          />
          <span className="text-sm font-semibold text-gray-200">{status.name}</span>
          <span className="text-xs text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEditStatus(status)}
            className="p-1 text-gray-500 hover:text-indigo-400 transition-colors"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDeleteStatus(status)}
            className="p-1 text-gray-500 hover:text-red-400 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 rounded-xl p-2 flex flex-col gap-2 min-h-[200px] transition-colors
          ${isOver ? "bg-indigo-950/40 border border-indigo-700/40" : "bg-gray-900/50"}`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEditTask} onDelete={onDeleteTask} />
          ))}
        </SortableContext>

        <button
          onClick={() => onAddTask(status.id)}
          className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-300 transition-colors
            p-2 rounded-lg hover:bg-gray-800 mt-1"
        >
          <Plus size={13} /> Agregar tarea
        </button>
      </div>
    </div>
  );
}
