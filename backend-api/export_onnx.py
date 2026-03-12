import asyncio
import os
from app.services.ai_engine import train_malware_model, AI_MODEL

try:
    from onnxmltools.convert import convert_xgboost
    from onnxmltools.convert.common.data_types import FloatTensorType
    import onnxmltools
except ImportError:
    print("[-] Missing ONNX libraries. Please run: pip install onnxmltools onnxconverter-common")
    exit(1)

async def export_model():
    print("[*] Training XGBoost Classifier...")
    await train_malware_model()
    
    clf = AI_MODEL.get("classifier")
    if not clf:
        print("[-] Training failed or no model found.")
        return

    print("[*] Exporting model to ONNX format...")
    
    # 6 features in our synthetic data model
    initial_type = [('float_input', FloatTensorType([None, 6]))]
    
    # Needs to specify target_opset for newer XGBoost compatibility
    onnx_model = convert_xgboost(clf, initial_types=initial_type, target_opset=12)
    
    output_dir = os.path.join(os.path.dirname(__file__), '..', 'enterprise-agent', 'models')
    os.makedirs(output_dir, exist_ok=True)
    
    output_path = os.path.join(output_dir, "threat_classifier_v2.onnx")
    
    with open(output_path, "wb") as f:
        f.write(onnx_model.SerializeToString())
        
    print(f"[+] Successfully exported model to: {output_path}")
    print("[+] The C++ Enterprise Agent is now ready for local inference.")

if __name__ == "__main__":
    asyncio.run(export_model())
