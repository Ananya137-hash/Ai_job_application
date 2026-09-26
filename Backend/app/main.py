from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
#.\venv\Scripts\Activate

app = FastAPI(title="AI Job Application Agent API", version="1.0.0")

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "online", "message": "AI Job Application Agent Backend Running"}

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "fastapi-backend"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
