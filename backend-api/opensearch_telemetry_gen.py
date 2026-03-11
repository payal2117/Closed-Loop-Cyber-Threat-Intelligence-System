import time
import json
import random
import requests
from datetime import datetime, timedelta

OPENSEARCH_URL = "http://localhost:9200"
INDEX_NAME = "enterprise-telemetry"
HEADERS = {'Content-Type': 'application/json'}

def create_index():
    mapping = {
        "mappings": {
            "properties": {
                "timestamp": {"type": "date"},
                "hostName": {"type": "keyword"},
                "fileHash": {"type": "keyword"},
                "verdict": {"type": "keyword"},
                "entropy": {"type": "float"},
                "threatScore": {"type": "integer"},
                "aiFamily": {"type": "keyword"}
            }
        }
    }
    try:
        requests.put(f"{OPENSEARCH_URL}/{INDEX_NAME}", json=mapping, headers=HEADERS)
        print(f"[+] Index '{INDEX_NAME}' ensured.")
    except Exception as e:
        print(f"[-] Error creating index: {e}")

def generate_mock_event():
    families = ["Ransomware", "Trojan", "Adware", "Worm", "Benign"]
    verdicts = ["MALICIOUS", "SUSPICIOUS", "ALLOW"]
    hosts = ["WIN-ENTERPRISE-01", "WIN-ENTERPRISE-02", "WIN-SERVER-DB", "LINUX-DEV-88"]
    
    family = random.choice(families)
    
    if family == "Benign":
        verdict = "ALLOW"
        score = random.randint(0, 39)
        entropy = random.uniform(2.0, 5.0)
    else:
        verdict = random.choice(["MALICIOUS", "SUSPICIOUS"])
        score = random.randint(40, 150)
        entropy = random.uniform(6.5, 8.0)
        
    event = {
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "hostName": random.choice(hosts),
        "fileHash": f"{random.getrandbits(256):064x}",
        "verdict": verdict,
        "entropy": round(entropy, 2),
        "threatScore": score,
        "aiFamily": family
    }
    return event

def inject_telemetry():
    create_index()
    print("[*] Starting telemetry generator (Simulating C++ Agents)...")
    
    try:
        while True:
            event = generate_mock_event()
            resp = requests.post(f"{OPENSEARCH_URL}/{INDEX_NAME}/_doc", json=event, headers=HEADERS)
            
            if resp.status_code in [200, 201]:
                print(f"[+] Sent Event: {event['hostName']} | {event['aiFamily']} | {event['verdict']}")
            else:
                print(f"[-] Failed to send: {resp.text}")
                
            time.sleep(random.uniform(2.0, 5.0))
    except KeyboardInterrupt:
        print("\n[*] Stopped generator.")

if __name__ == "__main__":
    inject_telemetry()
