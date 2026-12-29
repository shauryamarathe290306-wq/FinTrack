
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.transactions import router as transactions_router
from app.api.budgets import router as budgets_router

app = FastAPI(
    title="FinTrack API",
    description="Personal Expense Tracker API",
    version="1.0.0",
)

# Frontend URLs
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(transactions_router)
app.include_router(budgets_router)


@app.get("/")
def root():
    return {"message": "Welcome to FinTrack API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
