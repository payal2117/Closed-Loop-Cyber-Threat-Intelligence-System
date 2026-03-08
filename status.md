# 🛡️ Closed-Loop Cyber Threat Intelligence System
> **Live Project Status & Documentation**

---

### 1. 📌 Overall Problem Statement
Modern cyber threats bypass outdated signature-based defenses using polymorphic code and zero-day exploits. Security systems remain fragmented:
- **Honeypots** collect data but don't automatically adapt defense rules.
- **Endpoint Agents** fail when relying on stale blacklist databases.
- **The Solution:** A unified, closed-loop ecosystem. Traffic is captured via honeynets, automatically executed in secure sandboxes, analyzed via Machine Learning, and instantly beamed to lightweight rust-agents deployed on user machines for proactive interception.

---

### 2. 🏛️ Architecture Overview
| Component | Stack | Primary Function |
| :--- | :--- | :--- |
| **Threat Ingestion** | Cowrie / Dionaea / Docker | Exposed high-interaction honeypot network trapping active malware. |
| **Object Storage** | MinIO (S3 Compatible) / MongoDB | Scalable storage holding captured payloads and telemetry logs. |
| **Sandbox Engine** | Docker / Strace / Wine / Bash | Ephemeral analysis containers safely extracting behavior (syscalls). |
| **Intelligence Core** | Python / FastAPI / Scikit-learn | Brain of the system. Uses ML to cluster novel behavior and score threats. |
| **Endpoint (EDI)** | Rust / Tokio | Memory-safe, high-speed OS agent protecting the end-user locally. | 
| **Command view** | React.js | Visualizes real-time global telemetry and agent health. |

---

### 3. 🔄 Flow and Pipeline
*The lifecycle of a neutralized threat:*

- **Step 1 [Capture]:** External attacker drops `payload.exe` into the Honeynet.
- **Step 2 [Storage]:** Python watcher (`malware_capture.py`) extracts SHA256 and ships payload to MinIO.
- **Step 3 [Detonation]:** Sandbox orchestrator mounts file in isolated container, executing it via Wine/Strace.
- **Step 4 [Analysis]:** Sandbox log is saved to MongoDB. The AI Engine (`DBSCAN`/`XGBoost`) parses it to flag novel behaviors.
- **Step 5 [Interception]:** Later, an entirely different user downloads that same file.
- **Step 6 [Mitigation]:** The Rust EDI Agent catches the file write, calculates local entropy/heuristics, pulls the AI score from the cloud, and auto-deletes the file before it can execute.

---

### 4. 🧠 Methodology & Methods Used
| Method | Implementation | Purpose |
| :--- | :--- | :--- |
| **Deception Tech** | `honeynet/` | Entice attackers to reveal their techniques without risking production. |
| **Dynamic Analysis** | `sandbox/` | Unpack/execute code to read fundamental OS APIs instead of raw code. |
| **Unsupervised ML** | `DBSCAN` | Density clustering to natively group and flag unseen Zero-Day variants. |
| **Supervised ML** | `XGBoost` | High-accuracy decision trees to classify known signatures (e.g., Ransomware). |
| **Heuristic Math** | `Shannon Entropy` | Calculates binary randomness in Rust to mathematically spot encryption. |

---

### 5. 🛠️ What We Did & Its Use
- **Restructured Codebase:** Transitioned from scattered scripts into a professional micro-service monorepo.
- **Phase 1 [Capture Pipeline]:** Built automated linkage between the Honeypots and MinIO S3 Object Storage.
- **Phase 2 [Automated Sandbox]:** Engineered an ephemeral Docker cluster that programmatically detonates Linux & Windows malware.
- **Phase 3 [AI Upgrade]:** Replaced static dummy logic with real ML pipelines capable of reading Sandbox syscalls.
- **Phase 4 [Rust Client]:** Developed the actual client-side enforcer (EDI Agent) that patrols user hard-drives at high speed.

---

### 6. 🚦 Current Status & Task Tracker

| Phase / Feature | Status | Notes |
| :--- | :--- | :--- |
| **Architecture Scaffold** | ✅ Completed | Clean Mono-repo structure established. |
| **1. Malware Capture Pipeline** | ✅ Completed | Honeynet -> MongoDB -> MinIO working natively. |
| **2. Dynamic Sandbox Cluster** | ✅ Completed | Ephemeral Docker containers with `strace`/Wine implemented. |
| **3. AI ML Intelligence Core** | ✅ Completed | XGBoost Classifier and DBSCAN Clustering applied. |
| **4. Rust EDI Endpoint Agent** | ✅ Completed | High-performance watcher built with Threat Score mitigation. |
| **5. "Startup Upgrade" Request** | ⏳ Pending | Awaiting the user's specific powerful product upgrade plan. |
| **6. Dashboard React Overhaul** | ⏳ Pending | Awaiting start. |

*(Document Live: Will update dynamically based on upcoming instructions...)*
