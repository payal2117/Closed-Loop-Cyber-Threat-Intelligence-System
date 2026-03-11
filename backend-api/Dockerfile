FROM python:3.10-slim

WORKDIR /app

# Install system dependencies (needed for compiling some ML packages optionally)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Install dependencies (ignoring Sandbox Docker limits if running inside DIND)
RUN pip install --no-cache-dir -r requirements.txt aiohttp

COPY . .

# Run Uvicorn server dynamically reloading
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
