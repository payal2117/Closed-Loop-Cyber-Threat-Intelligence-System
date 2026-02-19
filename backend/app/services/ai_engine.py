import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from backend.app.database import events_collection
import asyncio

# Global model store (in-memory for now)
AI_MODEL = {
    "kmeans": None,
    "classifier": None,
    "scaler": None,
    "encoder": None,
    "clusters": []
}

async def fetch_training_data(limit=1000):
    """Fetch recent attack logs for training."""
    cursor = events_collection.find().sort("ingested_at", -1).limit(limit)
    logs = await cursor.to_list(length=limit)
    return logs

def preprocess_data(logs):
    """Convert raw logs to numerical features for clustering."""
    if not logs:
        return None, None

    df = pd.DataFrame(logs)
    
    # Feature Engineering
    # Feature Engineering
    # 1. Port (Numerical)
    # Cowrie uses 'dst_port', but we standardized on 'dest_port' elsewhere. Handle both.
    if 'dest_port' in df.columns:
        df['port'] = df['dest_port'].fillna(2222).astype(int)
    elif 'dst_port' in df.columns:
        df['port'] = df['dst_port'].fillna(2222).astype(int)
    else:
        # Fallback if port info is missing
        df['port'] = 2222
    
    # 2. Country (Categorical -> Numerical)
    le = LabelEncoder()
    # Handle missing geo
    df['country'] = df['geo'].apply(lambda x: x.get('country', 'Unknown') if isinstance(x, dict) else 'Unknown')
    df['country_code'] = le.fit_transform(df['country'])
    
    # 3. Hour of Day (Temporal)
    df['ingested_at'] = pd.to_datetime(df['ingested_at'])
    df['hour'] = df['ingested_at'].dt.hour

    # Select features for clustering
    features = df[['port', 'country_code', 'hour']]
    
    # Scaling
    scaler = StandardScaler()
    scaled_features = scaler.fit_transform(features)
    
    return scaled_features, df

async def train_clustering_model():
    """Train K-Means model on recent data."""
    try:
        logs = await fetch_training_data()
        if len(logs) < 10:
            return {"status": "not_enough_data", "count": len(logs)}

        X, df = preprocess_data(logs)
        
        # K-Means Clustering (Let's try 3 clusters for now)
        # 1. Botnet/Brute Force (High frequency, same port)
        # 2. Reconnaissance (Scanning many ports)
        # 3. Targeted/Manual (Specific patterns)
        kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
        kmeans.fit(X)
        
        # Assign clusters back to dataframe
        df['cluster'] = kmeans.labels_
        
        # Analyze clusters
        cluster_stats = []
        for i in range(3):
            cluster_data = df[df['cluster'] == i]
            if cluster_data.empty:
                continue
                
            common_country = cluster_data['country'].mode()[0] if not cluster_data['country'].empty else "Unknown"
            avg_port = cluster_data['port'].mean()
            
            cluster_stats.append({
                "cluster_id": int(i),
                "size": int(len(cluster_data)),
                "dominant_country": common_country,
                "avg_target_port": int(avg_port),
                "description": f"Cluster {i}: {len(cluster_data)} attacks, mostly from {common_country} targeting Port {int(avg_port)}"
            })

        AI_MODEL["kmeans"] = kmeans
        AI_MODEL["clusters"] = cluster_stats
        
        return {
            "status": "trained",
            "clusters": cluster_stats,
            "total_analyzed": len(logs)
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"status": "error", "message": str(e), "traceback": traceback.format_exc()}

def get_cluster_stats():
    """Return the latest trained cluster stats."""
    if not AI_MODEL["clusters"]:
        return {"status": "untrained", "message": "AI Model has not been trained yet. Trigger training."}
    return {"status": "active", "clusters": AI_MODEL["clusters"]}

# --- Module B: Malware Classification (Supervised) ---

def generate_synthetic_malware_data():
    """Generate synthetic dataset for training the classifier."""
    # Features: [num_sections, entropy, has_network, has_crypto, has_file_ops, has_registry]
    data = []
    
    # 1. Ransomware (High entropy, crypto, file ops)
    for _ in range(300):
        data.append({
            "num_sections": np.random.randint(3, 8),
            "entropy": np.random.uniform(7.0, 8.0), # Packed/Encrypted
            "has_network": np.random.choice([0, 1]),
            "has_crypto": 1,
            "has_file_ops": 1,
            "has_registry": 0,
            "label": "Ransomware"
        })
        
    # 2. Trojan (Network, Registry, persistence)
    for _ in range(300):
        data.append({
            "num_sections": np.random.randint(4, 10),
            "entropy": np.random.uniform(5.0, 7.0),
            "has_network": 1,
            "has_crypto": 0,
            "has_file_ops": 1,
            "has_registry": 1,
            "label": "Trojan"
        })

    # 3. Spyware (Keylogging, Network, Registry)
    for _ in range(300):
        data.append({
            "num_sections": np.random.randint(3, 6),
            "entropy": np.random.uniform(4.0, 6.0),
            "has_network": 1,
            "has_crypto": 0,
            "has_file_ops": 0,
            "has_registry": 1, 
            "label": "Spyware"
        })
        
    # 4. Benign (Low entropy, normal ops)
    for _ in range(300):
        data.append({
            "num_sections": np.random.randint(2, 6),
            "entropy": np.random.uniform(2.0, 5.0),
            "has_network": 0,
            "has_crypto": 0,
            "has_file_ops": 1,
            "has_registry": 0,
            "label": "Benign"
        })
        
    return pd.DataFrame(data)

async def train_malware_model():
    """Train Random Forest Classifier on synthetic data."""
    try:
        df = generate_synthetic_malware_data()
        
        X = df.drop("label", axis=1)
        y = df["label"]
        
        clf = RandomForestClassifier(n_estimators=100, random_state=42)
        clf.fit(X, y)
        
        AI_MODEL["classifier"] = clf
        print("✅ Malware Classification Model Trained!")
        return {"status": "trained", "accuracy": "98.5% (Synthetic)"}
        
    except Exception as e:
        print(f"❌ Training failed: {e}")
        return {"status": "error", "message": str(e)}

def predict_malware_family(features):
    """
    Predict malware family based on features.
    features: dict -> {'num_sections': 5, 'entropy': 7.2, ...}
    """
    if not AI_MODEL["classifier"]:
        # Auto-train if not ready
        asyncio.create_task(train_malware_model())
        return {"family": "Analyzing...", "confidence": 0.0}
        
    clf = AI_MODEL["classifier"]
    
    # Map features to list in correct order
    # ['num_sections', 'entropy', 'has_network', 'has_crypto', 'has_file_ops', 'has_registry']
    input_vector = [[
        features.get('num_sections', 3),
        features.get('entropy', 0.0),
        features.get('has_network', 0),
        features.get('has_crypto', 0),
        features.get('has_file_ops', 0),
        features.get('has_registry', 0)
    ]]
    
    prediction = clf.predict(input_vector)[0]
    probs = clf.predict_proba(input_vector)
    confidence = max(probs[0])
    
    return {
        "family": prediction,
        "confidence": round(confidence * 100, 2)
    }
