import { create } from "zustand";
import type { Project, ProjectDetail, Status, Task } from "../api/types";

interface ProjectState {
  projects: Project[];
  current: ProjectDetail | null;
  setProjects: (p: Project[]) => void;
  setCurrent: (p: ProjectDetail | null) => void;

  // real-time handlers
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (id: number) => void;
  addStatus: (status: Status) => void;
  updateStatus: (status: Status) => void;
  removeStatus: (id: number) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  current: null,
  setProjects: (projects) => set({ projects }),
  setCurrent: (current) => set({ current }),

  addTask: (task) =>
    set((s) => s.current ? { current: { ...s.current, tasks: [...s.current.tasks, task] } } : s),

  updateTask: (task) =>
    set((s) =>
      s.current
        ? { current: { ...s.current, tasks: s.current.tasks.map((t) => (t.id === task.id ? task : t)) } }
        : s
    ),

  removeTask: (id) =>
    set((s) =>
      s.current ? { current: { ...s.current, tasks: s.current.tasks.filter((t) => t.id !== id) } } : s
    ),

  addStatus: (status) =>
    set((s) =>
      s.current ? { current: { ...s.current, statuses: [...s.current.statuses, status] } } : s
    ),

  updateStatus: (status) =>
    set((s) =>
      s.current
        ? { current: { ...s.current, statuses: s.current.statuses.map((st) => (st.id === status.id ? status : st)) } }
        : s
    ),

  removeStatus: (id) =>
    set((s) =>
      s.current
        ? { current: { ...s.current, statuses: s.current.statuses.filter((st) => st.id !== id) } }
        : s
    ),
}));
