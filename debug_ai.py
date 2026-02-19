import asyncio
import os
import sys

# Add project root to path
sys.path.append(os.getcwd())

try:
    from backend.app.services.ai_engine import train_clustering_model
    print("[*] Import success")
except Exception as e:
    print(f"[!] Import failed: {e}")
    sys.exit(1)

from backend.app.database import test_connection

async def main():
    print("[*] Connecting to DB...")
    await test_connection()
    
    print("[*] Running Training...")
    try:
        result = await train_clustering_model()
        print("[*] Result:", result)
    except Exception as e:
        print(f"[!] Execution failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
