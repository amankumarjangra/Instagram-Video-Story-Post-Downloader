from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="Instagram Downloader", version="1.0.0")

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# CORS middleware - Environment-specific configuration
cors_origins = [
    "http://localhost:3000",  # Local development
    "http://127.0.0.1:3000",  # Local development
    "https://instagram-video-story-post-downloader.onrender.com",  # Your actual Render URL
]

# In development, allow all origins for easier testing
if os.getenv("ENVIRONMENT") == "development":
    cors_origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include routers
from .routes.download import router as download_router
app.include_router(download_router, prefix="/api", tags=["download"])

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Instagram Downloader API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health",
        "endpoints": {
            "scrape": "POST /api/scrape",
            "download": "GET /api/download",
            "proxy_image": "GET /api/proxy-image",
            "health": "GET /api/health"
        }
    }

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Instagram Downloader API is running"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)