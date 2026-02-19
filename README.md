# Closed-Loop Cyber Threat Intelligence System

## Run Components

Open 4 separate terminals to run the system:

### 1. Backend (FastAPI)
```bash
uvicorn backend.app.main:app --reload
```

### 2. Frontend (React)
```bash
cd frontend
npm run dev
```

### 3. Log Shipper (Simulates sending logs to DB)
```bash
python -m backend.app.services.log_shipper
```

### 4. Attack Simulation (Generates fake attacks)
```bash
python simulation/attack_sim.py
```

## Prerequisites
- **MongoDB Atlas** (Ensure your `.env` has `MONGO_URI` set correctly)
- **Docker Desktop** (Should be running for container management)
