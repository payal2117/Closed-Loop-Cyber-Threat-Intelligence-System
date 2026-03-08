# Closed-Loop Cyber Threat Intelligence System

## Run Components

Open 4 separate terminals to run the system:

### 1. Backend API (FastAPI)
```bash
cd backend-api
uvicorn app.main:app --reload
```

### 2. Dashboard (React)
```bash
cd dashboard
npm run dev
```

### 3. Log Shipper (Simulates sending logs to DB)
```bash
cd backend-api
python -m app.services.log_shipper
```

### 4. Attack Simulation (Generates fake attacks)
```bash
python simulation/attack_sim.py
```

## Prerequisites
- **MongoDB Atlas** (Ensure your `.env` has `MONGO_URI` set correctly)
- **Docker Desktop** (Should be running for container management)

### 5. Real Sensor Deployment (Optional)
To run the actual Cowrie/Dionaea honeypot containers instead of the simulation:

**Start the Sensor:**
```bash
cd honeynet
docker-compose up -d
```

**Stop the Sensor:**
```bash
cd honeynet
docker-compose down
```
*Note: This requires Docker Desktop to be running.*
