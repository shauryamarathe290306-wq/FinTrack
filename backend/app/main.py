
from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.transactions import router as transactions_router

app = FastAPI(title="FinTrack API")

# Register authentication routes
app.include_router(auth_router)

# Register protected user routes
app.include_router(users_router)

# Register transaction routes
app.include_router(transactions_router)


@app.get("/")
def root():
    return {"message": "Welcome to FinTrack API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
