import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FolderOpen, Trash2, Pencil } from "lucide-react";
import { getProjects, createProject, updateProject, deleteProject } from "../api/projects";
import { useProjectStore } from "../store/projectStore";
import { AppLayout } from "../components/layout/AppLayout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import type { Project } from "../api/types";

export function ProjectsPage() {
  const navigate = useNavigate();
  const { projects, setProjects } = useProjectStore();
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<Project | null>(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProjects().then(setProjects);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const p = await createProject(form);
      setProjects([...projects, p]);
      setShowCreate(false);
      setForm({ name: "", description: "" });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setLoading(true);
    try {
      const p = await updateProject(editTarget.id, form);
      setProjects(projects.map((x) => (x.id === p.id ? p : x)));
      setEditTarget(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!confirm(`¿Eliminar "${project.name}"?`)) return;
    await deleteProject(project.id);
    setProjects(projects.filter((p) => p.id !== project.id));
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Mis Proyectos</h1>
            <p className="text-gray-400 text-sm mt-1">{projects.length} proyectos</p>
          </div>
          <Button onClick={() => { setForm({ name: "", description: "" }); setShowCreate(true); }}>
            <Plus size={16} className="mr-1.5 inline" />
            Nuevo proyecto
          </Button>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <FolderOpen size={48} className="mx-auto mb-4 opacity-40" />
            <p>No tienes proyectos aún. ¡Crea uno!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-gray-900 border border-gray-700 rounded-xl p-5 hover:border-gray-600
                  transition-colors cursor-pointer group"
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-100 text-lg leading-tight">{project.name}</h3>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm({ name: project.name, description: project.description ?? "" });
                        setEditTarget(project);
                      }}
                      className="p-1.5 text-gray-400 hover:text-indigo-400 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(project); }}
                      className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {project.description && (
                  <p className="text-sm text-gray-400 line-clamp-2">{project.description}</p>
                )}
                <p className="text-xs text-gray-600 mt-3">
                  {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nuevo proyecto">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input
            label="Nombre"
            placeholder="Mi proyecto"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-400">Descripción</label>
            <textarea
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100
                focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none placeholder:text-gray-500"
              rows={3}
              placeholder="Descripción del proyecto..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear proyecto"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Editar proyecto">
        <form onSubmit={handleEdit} className="flex flex-col gap-4">
          <Input
            label="Nombre"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-400">Descripción</label>
            <textarea
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100
                focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <Button variant="secondary" type="button" onClick={() => setEditTarget(null)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
