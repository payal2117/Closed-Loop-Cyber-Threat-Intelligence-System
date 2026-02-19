from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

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

from backend.app.database import events_collection, test_connection

@app.on_event("startup")
async def startup_db_client():
    await test_connection()

@app.get("/")
def read_root():
    return {"status": "active", "system": "Threat Intelligence Brain"}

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
