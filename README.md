# 🛡️ Closed-Loop Cyber Threat Intelligence System

A B2B enterprise-grade threat intelligence platform combining **C++ edge agents**, **AI/ML classification**, **honeypot deception networks**, and a **real-time analytics dashboard**.

---

## 🗺️ How Everything Connects

```
  [Attacker on Internet]
          │
          ▼
  ┌─────────────────────────────┐
  │  Honeynet Layer             │  ← Cowrie (SSH) + Dionaea (FTP/SMB/HTTP)
  └────────────┬────────────────┘
               │ captured payloads & logs
               ▼
  ┌─────────────────────────────┐
  │  Python AI Backend          │  ← FastAPI (Port 8000)
  │    log_shipper.py           │    Reads honeypot logs → sends to MongoDB
  │    sandbox_orchestrator.py  │    Detonates binaries in Docker sandbox
  │    ai_engine.py             │    XGBoost + DBSCAN ML models
  └────────────┬────────────────┘
               │
       ┌───────┴───────┐
       ▼               ▼
  MongoDB          OpenSearch
  (Port 27017)     (Port 9200)
  Honeynet events  C++ Agent telemetry
       │               │
       └───────┬───────┘
               ▼
  ┌─────────────────────────────┐
  │  React Dashboard (Port 5173)│
  │    Overview tab  ← MongoDB  │
  │    Enterprise Analytics tab │
  │                 ← OpenSearch│
  └─────────────────────────────┘

  ─────────────────────────────────
  [Deployed on each Windows Machine]
  ┌─────────────────────────────┐
  │  C++ Enterprise Agent       │
  │    Monitors filesystem      │
  │    SHA256 + Entropy hashing │
  │    ONNX AI model inference  │
  │    Quarantine via Win32 API │
  │    Streams JSON → OpenSearch│
  └─────────────────────────────┘
```

---

## ⚙️ Step-by-Step Setup (From Absolute Scratch)

### 0. One-Time Installation Requirements

**Install these tools first (if not already installed):**

| Tool | Download | Why |
|---|---|---|
| Docker Desktop | https://www.docker.com/products/docker-desktop/ | Runs all databases and honeypots |
| Python 3.10+ | https://www.python.org/downloads/ | Runs the AI backend |
| Node.js 18+ | https://nodejs.org/ | Runs the React dashboard |
| Git (optional) | https://git-scm.com/ | For cloning the repo |

After installing, verify each one works:
```bash
docker --version
python --version
node --version
npm --version
```

---

### 1. Configure Environment Variables

Create or verify the `.env` file at the **root** of the project:
```bash
# Check what's in it
cat .env
```
It should contain:
```env
MONGO_URI=mongodb://admin:supersecretpassword@localhost:27017/?authSource=admin
OPENSEARCH_URL=http://localhost:9200
```

---

### 2. Start the Databases (Terminal 1 — keep running)

```bash
# Navigate to root of project
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System"

# Start MongoDB and OpenSearch via Docker
docker-compose up mongodb opensearch-node1 -d

# Verify they are running
docker ps
```

Wait ~30 seconds for OpenSearch to fully start. You can verify:
```bash
# Should return a JSON response
curl http://localhost:9200
# Should connect without error
curl http://localhost:27017
```

---

### 3. Install Python Dependencies (One-Time)

```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\backend-api"

pip install -r requirements.txt
```

---

### 4. Start the Python AI Backend (Terminal 2 — keep running)

```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\backend-api"

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Verify it started:
```bash
# Open browser or run:
curl http://localhost:8000
# Should return: {"status": "active", "system": "Threat Intelligence Brain"}
```

---

### 5. Install and Start the React Dashboard (Terminal 3 — keep running)

```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\dashboard"

# Install dependencies (one-time)
npm install

# Start the dev server
npm run dev
```

Open your browser at: **http://localhost:5173**

---

### 6. Start the Honeynet Sensors (Terminal 4 — optional, keep running)

This deploys real SSH and FTP/SMB honeypots that attract and log attacker activity:
```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\honeynet"

docker-compose up -d

# Verify both honeypot containers are running
docker ps
```

Cowrie will listen on port `2222` (SSH). Dionaea on ports `2121`, `4445`, etc.

---

### 7. Start the Log Shipper (Terminal 5 — optional, runs alongside honeypots)

This watches honeypot log files and ships them into MongoDB so the **Overview** dashboard tab shows real data:
```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\backend-api"

python -m app.services.log_shipper
```

---

### 8. Stream Simulated Agent Telemetry (Terminal 6 — for demo/testing)

> **What this does:** Simulates 4 Windows enterprise machines sending real-time threat detection events (Trojan found on `WIN-SERVER-DB`, Ransomware on `WIN-ENTERPRISE-01`, etc.) to OpenSearch. This populates the **Enterprise Analytics** dashboard tab instantly.
> 
> In a real B2B deployment, the compiled C++ Agent replaces this script entirely.

```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\backend-api"

python opensearch_telemetry_gen.py

# You will see output like:
# [+] Sent Event: WIN-ENTERPRISE-01 | Ransomware | MALICIOUS
# [+] Sent Event: WIN-SERVER-DB | Benign | ALLOW
# Press Ctrl+C to stop
```

---

## 🖥️ Building the Real C++ Windows Endpoint Agent (B2B Client Deployment)

> This binary is installed on each Windows machine you want to protect.

### One-Time Prerequisites:
1. Install **Visual Studio 2022** with "Desktop development with C++" workload
2. Install **CMake**: https://cmake.org/download/ — add to PATH during install
3. Install **vcpkg**:
   ```bash
   git clone https://github.com/microsoft/vcpkg
   cd vcpkg
   bootstrap-vcpkg.bat
   ```
4. Install C++ libraries via vcpkg:
   ```bash
   vcpkg install openssl nlohmann-json curl onnxruntime --triplet x64-windows
   vcpkg integrate install
   ```

### Build the Agent:
```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\enterprise-agent"

mkdir build
cd build

cmake .. -DCMAKE_TOOLCHAIN_FILE="[path-to-vcpkg]\scripts\buildsystems\vcpkg.cmake"

cmake --build . --config Release
```

### Export the AI Model (required before running the agent):
```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\backend-api"

pip install onnxmltools onnxconverter-common
python export_onnx.py

# This creates: enterprise-agent/models/threat_classifier_v2.onnx
```

### Run the Agent:
```bash
cd "d:\VIT\Sem 6\Closed-Loop Cyber Threat Intelligence System\enterprise-agent\build\Release"

.\EnterpriseAgent.exe
```

The agent monitors `C:\Users\Public` by default. To test it:
```bash
# Open another terminal and drop a file into the watched folder:
copy C:\Windows\System32\calc.exe C:\Users\Public\calc.exe

# The agent terminal will print:
# [***] Analysing File Event: C:\Users\Public\calc.exe
# [4] AI CORE -> Family classification: Benign (85% confidence)
```

---

## 📁 Project Structure

| Directory | Purpose |
|---|---|
| `enterprise-agent/` | C++ edge sensor binary for Windows client deployment |
| `backend-api/` | Python FastAPI: AI brain, sandbox orchestrator, secure API |
| `dashboard/` | React.js real-time analytics frontend |
| `honeynet/` | Docker honeypot sensors (Cowrie SSH + Dionaea multi-protocol) |
| `sandbox/` | Ephemeral Docker malware detonation chamber |
| `docker-compose.yml` | Orchestrates MongoDB + OpenSearch + Backend + Dashboard |

---

## 🚦 What Should Be Running for Full System

| Terminal | Command | Status indicator |
|---|---|---|
| Docker | `docker-compose up mongodb opensearch-node1 -d` | `docker ps` shows 2 containers |
| Python Backend | `uvicorn app.main:app --port 8000 --reload` | `localhost:8000` responds |
| React Dashboard | `npm run dev` | `localhost:5173` opens |
| Honeynet (optional) | `cd honeynet && docker-compose up -d` | ports 2222, 2121 open |
| Log Shipper (optional) | `python -m app.services.log_shipper` | console shows log shipping |
| Telemetry Sim | `python opensearch_telemetry_gen.py` | Enterprise Analytics tab fills up |
| C++ Agent (optional) | `.\EnterpriseAgent.exe` | watches C:\Users\Public |
