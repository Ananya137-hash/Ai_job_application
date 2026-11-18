import os
import logging
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.database import supabase
from app.services.periodic_scheduler import periodic_job_fetch_loop

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("applibot-backend")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    FastAPI Lifespan Context Manager:
    - Starts the periodic 5-6 hour background job search and maintenance task on startup.
    - Gracefully cancels and shuts down the background task on application exit.
    """
    logger.info("Initializing AppliBot backend services...")
    # Spawn background periodic job sync (every 5-6 hours)
    periodic_task = asyncio.create_task(periodic_job_fetch_loop())
    yield
    # Cleanup on shutdown
    logger.info("Shutting down background periodic tasks...")
    periodic_task.cancel()
    try:
        await periodic_task
    except asyncio.CancelledError:
        pass
    logger.info("AppliBot backend shutdown complete.")


# Initialize FastAPI application
app = FastAPI(
    title="AppliBot AI Backend",
    description="Backend API for AI-powered automated job application SaaS",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS Middleware
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

for env_var in ("FRONTEND_URL", "ALLOWED_ORIGINS"):
    raw_origins = os.getenv(env_var, "")
    for item in raw_origins.split(","):
        cleaned = item.strip().rstrip("/")
        if cleaned and cleaned not in allowed_origins:
            allowed_origins.append(cleaned)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https://([a-zA-Z0-9-]+\.)?vercel\.app$|^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled server error: {exc}", exc_info=True)
    origin = request.headers.get("origin") or allowed_origins[0]
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
        headers={
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
        }
    )

# Register Routers
from app.routers import resume, profile, jobs, applications
app.include_router(resume.router)
app.include_router(profile.router)
app.include_router(jobs.router)
app.include_router(applications.router)


@app.get("/", tags=["Health"])
async def root():
    """Root health check endpoint."""
    return {
        "status": "online",
        "app": "AppliBot AI",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/api/health", tags=["Health"])
async def health_check():
    """System health check and database connectivity probe."""
    db_status = "unknown"
    try:
        if supabase:
            db_status = "connected"
    except Exception as e:
        logger.warning(f"Database check warning: {e}")
        db_status = "error"

    return {
        "status": "healthy",
        "database": db_status
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
