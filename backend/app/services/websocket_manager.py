import json
from collections import defaultdict

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        # project_id -> list of websockets
        self._connections: dict[int, list[WebSocket]] = defaultdict(list)

    async def connect(self, websocket: WebSocket, project_id: int):
        await websocket.accept()
        self._connections[project_id].append(websocket)

    def disconnect(self, websocket: WebSocket, project_id: int):
        connections = self._connections.get(project_id, [])
        if websocket in connections:
            connections.remove(websocket)

    async def broadcast(self, project_id: int, event: str, data: dict):
        message = json.dumps({"event": event, "data": data})
        dead = []
        for ws in self._connections.get(project_id, []):
            try:
                await ws.send_text(message)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws, project_id)


manager = ConnectionManager()
