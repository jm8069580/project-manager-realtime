# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ProjectFlow** — a full-stack real-time project management tool with Kanban boards. Users can create projects, manage tasks across customizable status columns, and see live updates via WebSockets when collaborating.

## Development Commands

### Prerequisites
- Docker (for PostgreSQL)
- [UV](https://astral.sh/uv) (Python package manager)
- Node.js + npm

### Database
```bash
docker compose up -d          # Start PostgreSQL 16 on localhost:5432
```

### Backend (FastAPI)
```bash
cd backend
cp .env.example .env          # First time only
uv sync                       # Install dependencies
uv run uvicorn app.main:app --reload --port 8000
```
API docs available at http://localhost:8000/docs

```bash
uv run pytest                 # Run tests
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev                   # Dev server at http://localhost:5173
npm run build                 # TypeScript check + production build
npm run lint                  # ESLint
```

## Architecture

### Stack
- **Backend:** Python, FastAPI, SQLAlchemy ORM, PostgreSQL
- **Frontend:** React, TypeScript, Vite, Zustand, Tailwind CSS, @dnd-kit, Axios
- **Real-time:** WebSockets (one connection per project)
- **Auth:** JWT (HS256) with bcrypt password hashing

### Data Model
- **User** → owns many **Projects**
- **Project** → has many **Statuses** (Kanban columns) and **Tasks**
- **Task** → belongs to a Project, references a Status via `status_id`
- Default statuses ("To Do", "In Progress", "Done") are auto-created when a new project is made

### Backend Structure
```
backend/app/
├── main.py          # FastAPI app, CORS, router registration
├── config.py        # Settings from .env (DATABASE_URL, SECRET_KEY, etc.)
├── database.py      # SQLAlchemy engine and session
├── models/          # ORM models (user, project, task, status)
├── schemas/         # Pydantic request/response schemas
├── routers/         # Route handlers (auth, projects, tasks, statuses, websocket)
├── services/
│   └── websocket_manager.py  # ConnectionManager: project_id → [WebSocket]
└── core/
    ├── security.py  # JWT creation/validation, password hashing
    └── deps.py      # get_current_user dependency injection
```

### Frontend Structure
```
frontend/src/
├── api/             # Axios functions per resource (auth, projects, tasks, statuses)
│   ├── client.ts    # Axios instance with JWT Bearer interceptor + 401 redirect
│   └── types.ts     # TypeScript interfaces mirroring backend models
├── store/
│   ├── authStore.ts     # Zustand: token, user, login/logout
│   └── projectStore.ts  # Zustand: projects/tasks/statuses state + WebSocket handlers
├── hooks/
│   └── useProjectWebSocket.ts  # Opens WS connection, dispatches events to projectStore
├── components/kanban/   # KanbanBoard (dnd-kit), KanbanColumn, TaskCard
└── pages/               # LoginPage, RegisterPage, ProjectsPage, ProjectDetailPage
```

### Real-Time Data Flow
1. User action (e.g., drag task to new column)
2. Frontend calls REST API (`PUT /projects/{id}/tasks/{id}`)
3. Backend updates DB, then broadcasts event via `ConnectionManager`
4. All clients connected to `/ws/{project_id}?token={jwt}` receive the event
5. `useProjectWebSocket` dispatches event → Zustand store updates → React re-renders

WebSocket event types: `task_created`, `task_updated`, `task_deleted`, `status_created`, `status_updated`, `status_deleted`

### Auth Flow
- JWT stored in `localStorage`, injected via Axios interceptor
- WebSocket auth: token passed as query param (`/ws/{project_id}?token=...`)
- All API routes validate `owner_id == current_user.id` for user isolation
- 401 responses automatically redirect to `/login`

## Environment Variables (Backend)

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/project_manager
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Tables are auto-created on backend startup via `Base.metadata.create_all()`.
