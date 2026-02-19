import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_ai():
    print(f"[*] Checking Data Stats at {BASE_URL}/stats...")
    try:
        resp = requests.get(f"{BASE_URL}/stats")
        print(f"Status Code: {resp.status_code}")
        print("Response:", resp.json())
        count = resp.json().get("total_attacks_captured", 0)
        print(f"Total Attacks: {count}")
    except Exception as e:
        print(f"[!] Stats Failed: {e}")
        return

    print(f"\n[*] Triggering AI Training at {BASE_URL}/ai/train...")
    try:
        resp = requests.post(f"{BASE_URL}/ai/train")
        print(f"Status Code: {resp.status_code}")
        print("Response:", resp.text)
    except Exception as e:
        print(f"[!] Training Failed: {e}")

    print("\n[*] Fetching Clusters at {BASE_URL}/ai/clusters...")
    try:
        resp = requests.get(f"{BASE_URL}/ai/clusters")
        print(f"Status Code: {resp.status_code}")
        print("Response:", resp.text)
    except Exception as e:
        print(f"[!] Fetching Clusters Failed: {e}")

if __name__ == "__main__":
    test_ai()
