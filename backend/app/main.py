from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, projects, statuses, tasks, websocket

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Project Manager API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(statuses.router)
app.include_router(tasks.router)
app.include_router(websocket.router)


@app.get("/")
def root():
    return {"message": "Project Manager API"}
