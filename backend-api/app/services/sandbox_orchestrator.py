import os
import time
import docker
import asyncio
from datetime import datetime
from minio import Minio
from app.database import events_collection

# Configuration
MINIO_ENDPOINT = os.getenv("MINIO_ENDPOINT", "localhost:9000")
MINIO_ACCESS_KEY = os.getenv("MINIO_ROOT_USER", "admin")
MINIO_SECRET_KEY = os.getenv("MINIO_ROOT_PASSWORD", "SuperSecretPassword!")
MINIO_BUCKET = "malware-samples"
DOCKER_IMAGE = "cti_sandbox_base:latest"

# Initialize Clients
print("[*] Connecting to Docker socket...")
try:
    docker_client = docker.from_env()
    docker_client.ping()
    print("[*] Docker connection successful.")
except Exception as e:
    print(f"[!] Docker connection failed: {e}")
    # In a real setup, we would exit here if Docker is mandatory
    
print(f"[*] Connecting to MinIO ({MINIO_ENDPOINT})...")
minio_client = Minio(
    MINIO_ENDPOINT,
    access_key=MINIO_ACCESS_KEY,
    secret_key=MINIO_SECRET_KEY,
    secure=False
)

def build_sandbox_image():
    """Builds the sandbox Docker image if it doesn't exist."""
    try:
        docker_client.images.get(DOCKER_IMAGE)
        print(f"[*] Image {DOCKER_IMAGE} already exists.")
    except docker.errors.ImageNotFound:
        print(f"[*] Building sandbox image {DOCKER_IMAGE}...")
        sandbox_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../sandbox"))
        docker_client.images.build(path=sandbox_dir, tag=DOCKER_IMAGE, rm=True)
        print("[*] Build complete.")

def download_sample(object_name, dest_path):
    """Downloads a malware sample from MinIO."""
    print(f"[*] Downloading {object_name}...")
    minio_client.fget_object(MINIO_BUCKET, object_name, dest_path)
    return dest_path

async def run_sandbox(object_name, file_hash):
    """Executes malware in an ephemeral container and extracts logs."""
    local_sample_dir = os.path.abspath(f"./tmp_{file_hash}")
    os.makedirs(local_sample_dir, exist_ok=True)
    
    local_sample_path = os.path.join(local_sample_dir, "target.bin")
    download_sample(object_name, local_sample_path)

    print(f"[*] Starting Sandbox container for {file_hash}...")
    try:
        container = docker_client.containers.run(
            DOCKER_IMAGE,
            name=f"sandbox_{file_hash[:8]}",
            volumes={
                local_sample_dir: {'bind': '/sandbox', 'mode': 'rw'}
            },
            network_mode="bridge",
            detach=True,
            mem_limit="512m",
            cpu_quota=50000,
            cap_drop=["ALL"], # Drop all capabilities
            cap_add=["NET_RAW", "SYS_PTRACE"] # Only what tracing needs
        )
        
        # Wait for the trace runner to finish (timeout handled via shell script)
        result = container.wait(timeout=40)
        print(f"[*] Execution finished with status code: {result['StatusCode']}")
        
        # Extract logs directly from container STDOUT for debug
        logs = container.logs().decode('utf-8')
        print(f"\n--- Container Output ---\n{logs}\n-----------------------")
        
        # Read the generated strace logs from the mounted volume
        strace_log_path = os.path.join(local_sample_dir, "strace.log")
        wine_log_path = os.path.join(local_sample_dir, "strace_wine.log")
        
        behavior_report = {
            "timestamp": datetime.now(),
            "event_type": "sandbox_analysis",
            "file_hash": file_hash,
            "system_calls": []
        }
        
        # Parse logs roughly
        for log_file in [strace_log_path, wine_log_path]:
            if os.path.exists(log_file):
                with open(log_file, "r", encoding="utf-8", errors="ignore") as f:
                    behavior_report["system_calls"].extend(f.readlines()[:1000]) # Cap to 1k lines
                    
        # Clean up container
        container.remove(force=True)
        print("[*] Container destroyed.")
        
        # Log to MongoDB
        await events_collection.insert_one(behavior_report)
        print(f"[*] Sandbox report saved to DB for {file_hash}.")
        
    except Exception as e:
        print(f"[!] Sandbox execution failed: {e}")
    finally:
        # Cleanup local samples
        if os.path.exists(local_sample_path):
            os.remove(local_sample_path)

async def poll_for_malware():
    """Polls MongoDB for pending malware analyses."""
    print("[*] Orchestrator listening for pending samples...")
    while True:
        # Find one pending sample
        pending = await events_collection.find_one_and_update(
            {"status": "pending_analysis", "event_type": "malware_capture"},
            {"$set": {"status": "analyzing"}}
        )
        
        if pending:
            storage_location = pending.get("storage_location", "")
            if storage_location.startswith(f"minio://{MINIO_BUCKET}/"):
                object_name = storage_location.replace(f"minio://{MINIO_BUCKET}/", "")
                await run_sandbox(object_name, pending.get("file_hash"))
                
                # Update status to complete
                await events_collection.update_one(
                    {"_id": pending["_id"]},
                    {"$set": {"status": "analysis_complete"}}
                )
        else:
            await asyncio.sleep(5)

if __name__ == "__main__":
    if "docker_client" in locals():
        build_sandbox_image()
        asyncio.run(poll_for_malware())
    else:
        print("[!] Cannot start orchestrator without Docker daemon running.")
