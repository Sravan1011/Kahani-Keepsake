from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Reserve startup and shutdown hooks for database and job-worker wiring."""
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Backend API for preserving multilingual family stories.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "kahani-keepsake-api"}


app.include_router(api_router, prefix=settings.api_v1_prefix)
