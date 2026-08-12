import api from "./client";
import type { Task } from "./types";

export const createTask = (
  projectId: number,
  data: { title: string; description?: string; priority?: string; deadline?: string; status_id?: number }
) => api.post<Task>(`/projects/${projectId}/tasks/`, data).then((r) => r.data);

export const updateTask = (
  projectId: number,
  taskId: number,
  data: Partial<{ title: string; description: string; priority: string; deadline: string; status_id: number }>
) => api.put<Task>(`/projects/${projectId}/tasks/${taskId}`, data).then((r) => r.data);

export const deleteTask = (projectId: number, taskId: number) =>
  api.delete(`/projects/${projectId}/tasks/${taskId}`);
