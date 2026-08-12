export interface User {
  id: number;
  email: string;
  username: string;
  is_active: boolean;
  created_at: string;
}

export interface Status {
  id: number;
  name: string;
  color: string;
  order: number;
  project_id: number;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high";
  deadline: string | null;
  project_id: number;
  status_id: number | null;
  status: Status | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  owner_id: number;
  created_at: string;
  updated_at: string;
  statuses: Status[];
}

export interface ProjectDetail extends Project {
  tasks: Task[];
}
