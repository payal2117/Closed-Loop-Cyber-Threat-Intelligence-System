import asyncio
import json
import os
import time
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import datetime

# Load Environment
# Load Environment (Expects to be run from project root)
load_dotenv(os.path.join(os.getcwd(), '.env'))

MONGO_URI = os.getenv("MONGO_URI")
# Adjust path to where docker maps the logs relative to this script
BASE_SENSOR_DIR = os.path.join(os.getcwd(), "sensor")
LOG_FILENAME = "cowrie.json"

def find_log_file(base_dir):
    for root, dirs, files in os.walk(base_dir):
        if LOG_FILENAME in files:
            return os.path.join(root, LOG_FILENAME)
    return None

async def ship_logs():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client["threat_intel_db"]
    collection = db["honeynet_events"]
    
    print(f"Searching for {LOG_FILENAME} in {BASE_SENSOR_DIR}...")
    
    log_path = None
    while log_path is None:
        log_path = find_log_file(BASE_SENSOR_DIR)
        if log_path:
            print(f"Found log file at: {log_path}")
        else:
            print("Log file not found yet... waiting for Cowrie to start/generate logs...")
            await asyncio.sleep(5)
    
    print("Watching for new logs...")
    
    try:
        with open(log_path, "r") as f:
            # Go to the end of the file initially
            f.seek(0, 2)
            
            while True:
                line = f.readline()
                if not line:
                    await asyncio.sleep(0.5)
                    continue
                
                try:
                    data = json.loads(line)
                    # Add Metadata
                    data["ingested_at"] = datetime.datetime.utcnow()
                    data["sensor_node"] = "local_docker_1"
                    
                    # SIMULATED GEOIP FOR VISUALIZATION
                    # In a real app, use GeoIP2 database here.
                    import random
                    data["geo"] = {
                        "lat": random.uniform(-50, 60),
                        "long": random.uniform(-100, 140),
                        "country": "Unknown Region"
                    }
                    
                    # Insert
                    await collection.insert_one(data)
                    print(f" [>] Shipped Event: {data.get('eventid')} from {data.get('src_ip')}")
                except json.JSONDecodeError:
                    pass
                except Exception as e:
                    print(f"Error: {e}")

    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    # We need to run this from the project root for the path to work correctly
    # python -m backend.app.services.log_shipper
    asyncio.run(ship_logs())
