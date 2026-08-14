from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from app.database import engine, Base
from app.routers import distributors, retailers, forecast, backup, products, auth  # ✅ auth imported

load_dotenv()

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Supply Chain Management System",
    description="API for managing supply chain with authentication",
    version="2.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)  # ✅ This must be here
app.include_router(distributors.router)
app.include_router(retailers.router)
app.include_router(forecast.router)
app.include_router(backup.router)
app.include_router(products.router)

@app.get("/")
async def root():
    return {
        "message": "Supply Chain Management System API",
        "version": "2.0.0",
        "auth_required": True
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}