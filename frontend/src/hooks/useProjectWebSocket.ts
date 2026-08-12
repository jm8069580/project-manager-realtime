import { useEffect, useRef } from "react";
import { useProjectStore } from "../store/projectStore";
import type { Status, Task } from "../api/types";

export function useProjectWebSocket(projectId: number | null, token: string | null) {
  const ws = useRef<WebSocket | null>(null);
  const { addTask, updateTask, removeTask, addStatus, updateStatus, removeStatus } = useProjectStore();

  useEffect(() => {
    if (!projectId || !token) return;

    const socket = new WebSocket(`ws://localhost:8000/ws/${projectId}?token=${token}`);
    ws.current = socket;

    socket.onmessage = (e) => {
      const { event, data } = JSON.parse(e.data);
      switch (event) {
        case "task_created":   addTask(data as Task);        break;
        case "task_updated":   updateTask(data as Task);     break;
        case "task_deleted":   removeTask((data as { id: number }).id); break;
        case "status_created": addStatus(data as Status);    break;
        case "status_updated": updateStatus(data as Status); break;
        case "status_deleted": removeStatus((data as { id: number }).id); break;
      }
    };

    return () => {
      socket.close();
    };
  }, [projectId, token, addTask, updateTask, removeTask, addStatus, updateStatus, removeStatus]);
}
