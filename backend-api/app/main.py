from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from .services.analyzer import analyze_file
from .services.ai_engine import train_clustering_model, get_cluster_stats
import aiohttp

OPENSEARCH_URL = os.getenv("OPENSEARCH_URL", "http://localhost:9200")

load_dotenv()

app = FastAPI(title="Threat Intel Brain")

# CORS (Allow Frontend to talk to us)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev only, restrict often
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.database import events_collection, test_connection

@app.on_event("startup")
async def startup_db_client():
    await test_connection()

@app.get("/")
def read_root():
    return {"status": "active", "system": "Threat Intelligence Brain"}

@app.post("/analyze")
async def analyze_artifact(file: UploadFile = File(...)):
    """Analyze an uploaded file for malware."""
    content = await file.read()
    report = await analyze_file(content, file.filename)
    return report

@app.post("/ai/train")
async def train_ai():
    """Trigger K-Means clustering training."""
    result = await train_clustering_model()
    return result

@app.get("/ai/clusters")
async def get_clusters():
    """Get latest attack clusters."""
    return get_cluster_stats()

@app.get("/health")
def health_check():
    mongo_uri = os.getenv("MONGO_URI")
    db_status = "configured" if mongo_uri and "mongodb" in mongo_uri else "missing_config"
    return {"database": db_status}

@app.get("/stats")
async def get_stats():
    count = await events_collection.count_documents({})
    recent = await events_collection.find().sort("ingested_at", -1).limit(5).to_list(length=5)
    
    # reformating _id for json
    for doc in recent:
        doc["_id"] = str(doc["_id"])
        
    return {
        "total_attacks_captured": count,
        "recent_logs": recent
    }

@app.post("/telemetry")
async def get_telemetry(query: dict):
    """Secure proxy for Dashboard to query OpenSearch telemetry."""
    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{OPENSEARCH_URL}/enterprise-telemetry/_search", 
                json=query,
                headers={"Content-Type": "application/json"}
            ) as resp:
                data = await resp.json()
                return data
    except Exception as e:
        return {"error": "Failed to connect to OpenSearch Database", "details": str(e)}
