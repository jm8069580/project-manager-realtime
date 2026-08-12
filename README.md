# ProjectFlow — Project Manager Realtime

Stack: FastAPI + PostgreSQL + React + WebSockets

## Estructura

```
proyect-manager-realtime/
├── backend/        # FastAPI + SQLAlchemy + UV
├── frontend/       # Vite + React + Tailwind
└── docker-compose.yml
```

## Requisitos

- Docker + Docker Compose
- Python 3.11+ con [UV](https://github.com/astral-sh/uv)
- Node.js 18+

---

## 1. Base de datos (PostgreSQL)

```bash
docker compose up -d
```

---

## 2. Backend

```bash
cd backend

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias con UV
uv sync

# Ejecutar servidor
uv run uvicorn app.main:app --reload --port 8000
```

Las tablas se crean automáticamente al iniciar.

API docs: http://localhost:8000/docs

---

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

---

## Funcionalidades

- Registro e inicio de sesión con JWT
- CRUD de proyectos (privados por usuario)
- Estados dinámicos por proyecto con color personalizable
- CRUD de tareas con: título, descripción, prioridad, fecha límite, estado
- Vista Kanban con drag & drop entre columnas
- Vista lista con tabla
- Actualizaciones en tiempo real via WebSockets
