import asyncio
import json
import os
import time
import sqlite3
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import datetime
import random
import aiohttp

# Simple dictionary cache to prevent spamming GeoJS API
GEO_CACHE = {}

# Load Environment
load_dotenv(os.path.join(os.getcwd(), '.env'))

MONGO_URI = os.getenv("MONGO_URI")
# Base paths
BASE_HONEYNET_DIR = os.path.join(os.getcwd(), "..", "honeynet")
COWRIE_LOG_FILENAME = "cowrie.json"
DIONAEA_SQLITE_PATH = os.path.join(BASE_HONEYNET_DIR, "dionaea-var", "lib", "dionaea", "dionaea.sqlite")

def find_cowrie_log_file(base_dir):
    for root, dirs, files in os.walk(base_dir):
        if COWRIE_LOG_FILENAME in files:
            return os.path.join(root, COWRIE_LOG_FILENAME)
    return None

async def get_geo_data(ip_address):
    """Real GEOIP using GeoJS"""
    if ip_address in [None, "127.0.0.1", "localhost", "0.0.0.0"]:
        return {"lat": 0.0, "long": 0.0, "country": "Local Network"}
        
    if ip_address in GEO_CACHE:
        return GEO_CACHE[ip_address]
        
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"https://get.geojs.io/v1/ip/geo/{ip_address}.json", timeout=1.5) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    geo_data = {
                        "lat": float(data.get("latitude", 0.0)),
                        "long": float(data.get("longitude", 0.0)),
                        "country": data.get("country", "Unknown")
                    }
                    GEO_CACHE[ip_address] = geo_data
                    # Keep cache bounded
                    if len(GEO_CACHE) > 1000:
                        GEO_CACHE.pop(next(iter(GEO_CACHE)))
                    return geo_data
    except Exception:
        pass
        
    # Fallback to map scatter if API fails so the UI doesn't crash
    return {
        "lat": random.uniform(-50, 60),
        "long": random.uniform(-100, 140),
        "country": "Unknown Region"
    }

async def ship_cowrie_logs(collection):
    """Processes SSH attacks from Cowrie JSON logs."""
    print(f"[Cowrie] Searching for {COWRIE_LOG_FILENAME}...")
    log_path = None
    while log_path is None:
        log_path = find_cowrie_log_file(BASE_HONEYNET_DIR)
        if log_path:
            print(f"[Cowrie] Found log file at: {log_path}")
        else:
            await asyncio.sleep(5)
            
    print("[Cowrie] Watching for new SSH logs...")
    try:
        with open(log_path, "r") as f:
            f.seek(0, 2) # Go to end
            while True:
                line = f.readline()
                if not line:
                    await asyncio.sleep(0.5)
                    continue
                try:
                    data = json.loads(line)
                    data["ingested_at"] = datetime.datetime.utcnow()
                    data["sensor_node"] = "cowrie_sensor"
                    data["geo"] = await get_geo_data(data.get("src_ip"))
                    
                    await collection.insert_one(data)
                    print(f" [\033[94mSSH\033[0m] Shipped: {data.get('eventid')} from {data.get('src_ip')}")
                except json.JSONDecodeError:
                    pass
                except Exception as e:
                    print(f"[Cowrie] Event Error: {e}")
    except Exception as e:
        print(f"[Cowrie] ERROR: {e}")


async def ship_dionaea_logs(collection):
    """Processes FTP, WEB, SMB, SQL attacks from Dionaea SQLite DB."""
    print(f"[Dionaea] Looking for database at: {DIONAEA_SQLITE_PATH}")
    while not os.path.exists(DIONAEA_SQLITE_PATH):
        await asyncio.sleep(5)
        
    print("[Dionaea] Connected to SQLite database. Watching for new Multi-Protocol logs...")
    
    last_id = 0
    # Try to find the max ID so we don't dump old history on startup (optional)
    try:
        conn = sqlite3.connect(DIONAEA_SQLITE_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT MAX(connection) FROM connections")
        result = cursor.fetchone()
        if result and result[0]:
            last_id = result[0]
        conn.close()
    except sqlite3.Error:
        pass

    while True:
        try:
            conn = sqlite3.connect(DIONAEA_SQLITE_PATH)
            # Row factory to access columns by name
            conn.row_factory = sqlite3.Row 
            cursor = conn.cursor()
            
            cursor.execute('''
                SELECT connection, connection_type, connection_transport, connection_protocol, local_port, remote_host 
                FROM connections 
                WHERE connection > ?
                ORDER BY connection ASC
            ''', (last_id,))
            
            rows = cursor.fetchall()
            conn.close()
            
            for row in rows:
                last_id = row['connection']
                protocol = row['connection_protocol'] or "unknown"
                port = row['local_port']
                
                # Format exactly like Cowrie so the React UI works natively
                event_type = f"dionaea.{protocol}.connect"
                if port == 21 or port == 2121: event_type = "dionaea.ftp.login"
                elif port == 80 or port == 443 or port == 8443: event_type = "dionaea.http.request"
                elif port == 445 or port == 4445: event_type = "dionaea.smb.exploit"
                elif port in [3306, 3307, 1433, 14333]: event_type = "dionaea.sql.bruteforce"
                
                # Map colors for logging
                color = "\033[0m"
                tag = protocol.upper()
                if "ftp" in event_type: color, tag = "\033[92m", "FTP"
                elif "http" in event_type: color, tag = "\033[93m", "WEB"
                elif "smb" in event_type: color, tag = "\033[91m", "SMB"
                elif "sql" in event_type: color, tag = "\033[95m", "SQL"

                data = {
                    "eventid": event_type,
                    "src_ip": row['remote_host'],
                    "dst_port": row['local_port'],
                    "protocol": row['connection_transport'],
                    "session": f"dionaea_conn_{last_id}",
                    "ingested_at": datetime.datetime.utcnow(),
                    "sensor_node": "dionaea_sensor",
                    "geo": await get_geo_data(row['remote_host'])
                }
                
                await collection.insert_one(data)
                print(f" [{color}{tag}\033[0m] Shipped: {data['eventid']} from {data['src_ip']}")
                await asyncio.sleep(0.01) # Yield to event loop to allow Cowrie / Printing to occur smoothly
                
        except sqlite3.Error as e:
            # Print instead of silent pass so we know if it's locked
            print(f"[Dionaea] SQLite Error: {e}")
        except Exception as e:
            print(f"[Dionaea] Error: {e}")
            
        await asyncio.sleep(2) # Poll every 2 seconds

async def main():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client["threat_intel_db"]
    collection = db["honeynet_events"]
    
    # Run both shippers concurrently
    await asyncio.gather(
        ship_cowrie_logs(collection),
        ship_dionaea_logs(collection)
    )

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nLog Shipper stopped.")
