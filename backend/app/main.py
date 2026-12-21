from fastapi import FastAPI

app = FastAPI(title="FinTrack API")


@app.get("/")
def root():
    return {"message": "Welcome to FinTrack API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}