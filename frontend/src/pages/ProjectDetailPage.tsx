import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, LayoutList, LayoutGrid } from "lucide-react";
import { getProject } from "../api/projects";
import { createTask, updateTask as apiUpdateTask, deleteTask as apiDeleteTask } from "../api/tasks";
import { createStatus, updateStatus as apiUpdateStatus, deleteStatus as apiDeleteStatus } from "../api/statuses";
import { useProjectStore } from "../store/projectStore";
import { useAuthStore } from "../store/authStore";
import { useProjectWebSocket } from "../hooks/useProjectWebSocket";
import { AppLayout } from "../components/layout/AppLayout";
import { KanbanBoard } from "../components/kanban/KanbanBoard";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { PriorityBadge, StatusBadge } from "../components/ui/Badge";
import type { Status, Task } from "../api/types";

type View = "kanban" | "list";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const { current, setCurrent } = useProjectStore();
  const [view, setView] = useState<View>("kanban");

  // Modals
  const [taskModal, setTaskModal] = useState<{ open: boolean; task?: Task; statusId?: number }>({ open: false });
  const [statusModal, setStatusModal] = useState<{ open: boolean; status?: Status }>({ open: false });
  const [taskForm, setTaskForm] = useState({ title: "", description: "", priority: "medium", deadline: "", status_id: "" });
  const [statusForm, setStatusForm] = useState({ name: "", color: "#6366f1" });
  const [loading, setLoading] = useState(false);

  useProjectWebSocket(projectId, token);

  useEffect(() => {
    getProject(projectId).then(setCurrent);
    return () => setCurrent(null);
  }, [projectId]);

  if (!current) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full pt-20 text-gray-500">Cargando...</div>
      </AppLayout>
    );
  }

  // ─── Task handlers ────────────────────────────────────────────
  const openCreateTask = (statusId: number) => {
    setTaskForm({ title: "", description: "", priority: "medium", deadline: "", status_id: String(statusId) });
    setTaskModal({ open: true });
  };

  const openEditTask = (task: Task) => {
    setTaskForm({
      title: task.title,
      description: task.description ?? "",
      priority: task.priority,
      deadline: task.deadline ? task.deadline.slice(0, 10) : "",
      status_id: task.status_id ? String(task.status_id) : "",
    });
    setTaskModal({ open: true, task });
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: taskForm.title,
        description: taskForm.description || undefined,
        priority: taskForm.priority,
        deadline: taskForm.deadline || undefined,
        status_id: taskForm.status_id ? Number(taskForm.status_id) : undefined,
      };
      if (taskModal.task) {
        await apiUpdateTask(projectId, taskModal.task.id, payload);
      } else {
        await createTask(projectId, payload);
      }
      setTaskModal({ open: false });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    if (!confirm(`¿Eliminar "${task.title}"?`)) return;
    await apiDeleteTask(projectId, task.id);
  };

  // ─── Status handlers ───────────────────────────────────────────
  const openCreateStatus = () => {
    setStatusForm({ name: "", color: "#6366f1" });
    setStatusModal({ open: true });
  };

  const openEditStatus = (status: Status) => {
    setStatusForm({ name: status.name, color: status.color });
    setStatusModal({ open: true, status });
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (statusModal.status) {
        await apiUpdateStatus(projectId, statusModal.status.id, statusForm);
      } else {
        await createStatus(projectId, { ...statusForm, order: current.statuses.length });
      }
      setStatusModal({ open: false });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStatus = async (status: Status) => {
    if (!confirm(`¿Eliminar estado "${status.name}"?`)) return;
    await apiDeleteStatus(projectId, status.id);
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-56px)]">
        {/* Header */}
        <div className="border-b border-gray-800 px-6 py-4 flex items-center justify-between bg-gray-950">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-gray-400 hover:text-gray-200 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="font-bold text-xl text-gray-100">{current.name}</h1>
              {current.description && <p className="text-sm text-gray-400">{current.description}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setView("kanban")}
                className={`p-1.5 rounded transition-colors ${view === "kanban" ? "bg-gray-700 text-gray-100" : "text-gray-400 hover:text-gray-200"}`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setView("list")}
                className={`p-1.5 rounded transition-colors ${view === "list" ? "bg-gray-700 text-gray-100" : "text-gray-400 hover:text-gray-200"}`}
              >
                <LayoutList size={16} />
              </button>
            </div>
            <Button size="sm" variant="secondary" onClick={openCreateStatus}>
              <Plus size={14} className="mr-1 inline" /> Estado
            </Button>
            <Button size="sm" onClick={() => openCreateTask(current.statuses[0]?.id ?? 0)}>
              <Plus size={14} className="mr-1 inline" /> Tarea
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {view === "kanban" ? (
            <KanbanBoard
              projectId={projectId}
              statuses={current.statuses}
              tasks={current.tasks}
              onAddTask={openCreateTask}
              onEditTask={openEditTask}
              onDeleteTask={handleDeleteTask}
              onEditStatus={openEditStatus}
              onDeleteStatus={handleDeleteStatus}
            />
          ) : (
            <ListView
              tasks={current.tasks}
              onEdit={openEditTask}
              onDelete={handleDeleteTask}
            />
          )}
        </div>
      </div>

      {/* Task Modal */}
      <Modal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false })}
        title={taskModal.task ? "Editar tarea" : "Nueva tarea"}
      >
        <form onSubmit={handleSaveTask} className="flex flex-col gap-4">
          <Input
            label="Título"
            placeholder="Nombre de la tarea"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-400">Descripción</label>
            <textarea
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100
                focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none placeholder:text-gray-500"
              rows={3}
              placeholder="Descripción opcional..."
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-sm text-gray-400">Prioridad</label>
              <select
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100
                  focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-gray-400">Estado</label>
              <select
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100
                  focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={taskForm.status_id}
                onChange={(e) => setTaskForm({ ...taskForm, status_id: e.target.value })}
              >
                <option value="">Sin estado</option>
                {current.statuses.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <Input
            label="Fecha límite"
            type="date"
            value={taskForm.deadline}
            onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
          />
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="secondary" type="button" onClick={() => setTaskModal({ open: false })}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : taskModal.task ? "Guardar" : "Crear tarea"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Status Modal */}
      <Modal
        open={statusModal.open}
        onClose={() => setStatusModal({ open: false })}
        title={statusModal.status ? "Editar estado" : "Nuevo estado"}
      >
        <form onSubmit={handleSaveStatus} className="flex flex-col gap-4">
          <Input
            label="Nombre"
            placeholder="En progreso"
            value={statusForm.name}
            onChange={(e) => setStatusForm({ ...statusForm, name: e.target.value })}
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-400">Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={statusForm.color}
                onChange={(e) => setStatusForm({ ...statusForm, color: e.target.value })}
                className="w-10 h-10 rounded cursor-pointer bg-transparent border-0"
              />
              <Input
                value={statusForm.color}
                onChange={(e) => setStatusForm({ ...statusForm, color: e.target.value })}
                placeholder="#6366f1"
                className="flex-1"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="secondary" type="button" onClick={() => setStatusModal({ open: false })}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : statusModal.status ? "Guardar" : "Crear estado"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

function ListView({ tasks, onEdit, onDelete }: { tasks: Task[]; onEdit: (t: Task) => void; onDelete: (t: Task) => void }) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p>No hay tareas. ¡Crea una!</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
            <th className="text-left px-5 py-3">Tarea</th>
            <th className="text-left px-5 py-3">Estado</th>
            <th className="text-left px-5 py-3">Prioridad</th>
            <th className="text-left px-5 py-3">Deadline</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
              <td className="px-5 py-3">
                <p className="font-medium text-gray-100">{task.title}</p>
                {task.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{task.description}</p>}
              </td>
              <td className="px-5 py-3">
                {task.status ? (
                  <StatusBadge label={task.status.name} color={task.status.color} />
                ) : (
                  <span className="text-gray-500 text-xs">—</span>
                )}
              </td>
              <td className="px-5 py-3">
                <PriorityBadge priority={task.priority} />
              </td>
              <td className="px-5 py-3 text-gray-400 text-xs">
                {task.deadline ? new Date(task.deadline).toLocaleDateString() : "—"}
              </td>
              <td className="px-5 py-3">
                <div className="flex justify-end gap-2">
                  <button onClick={() => onEdit(task)} className="text-gray-400 hover:text-indigo-400 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                  </button>
                  <button onClick={() => onDelete(task)} className="text-gray-400 hover:text-red-400 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
