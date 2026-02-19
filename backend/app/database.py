import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = "threat_intel_db"

if not MONGO_URI:
    print("WARNING: MONGO_URI not found in .env file")

client = AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]

# Collections
events_collection = db["honeynet_events"]
analysis_collection = db["malware_analysis"]
binaries_gridfs = db["binaries_store"]

async def test_connection():
    try:
        await client.admin.command('ping')
        print("Pinged your deployment. You successfully connected to MongoDB!")
    except Exception as e:
        print(f"Connection failed: {e}")
