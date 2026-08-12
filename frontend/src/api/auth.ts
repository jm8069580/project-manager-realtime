import api from "./client";
import type { User } from "./types";

export const register = (data: { email: string; username: string; password: string }) =>
  api.post<User>("/auth/register", data).then((r) => r.data);

export const login = (data: { email: string; password: string }) =>
  api.post<{ access_token: string; token_type: string }>("/auth/login", data).then((r) => r.data);
