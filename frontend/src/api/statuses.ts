import api from "./client";
import type { Status } from "./types";

export const createStatus = (projectId: number, data: { name: string; color?: string; order?: number }) =>
  api.post<Status>(`/projects/${projectId}/statuses/`, data).then((r) => r.data);

export const updateStatus = (projectId: number, statusId: number, data: Partial<{ name: string; color: string; order: number }>) =>
  api.put<Status>(`/projects/${projectId}/statuses/${statusId}`, data).then((r) => r.data);

export const deleteStatus = (projectId: number, statusId: number) =>
  api.delete(`/projects/${projectId}/statuses/${statusId}`);
