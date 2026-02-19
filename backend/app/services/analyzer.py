import hashlib
import re
import pefile
import io
import math
from backend.app.services.ai_engine import predict_malware_family

def calculate_entropy(data: bytes):
    """Calculate Shannon entropy of byte data."""
    if not data:
        return 0
    entropy = 0
    for x in range(256):
        p_x = float(data.count(bytes([x]))) / len(data)
        if p_x > 0:
            entropy += - p_x * math.log(p_x, 2)
    return entropy

def calculate_hashes(file_content: bytes):
    return {
        "md5": hashlib.md5(file_content).hexdigest(),
        "sha1": hashlib.sha1(file_content).hexdigest(),
        "sha256": hashlib.sha256(file_content).hexdigest()
    }

def extract_strings(file_content: bytes, min_length=4):
    """Extracts ASCII strings from binary data."""
    try:
        # Simple regex for ASCII strings
        pattern = b'[ -~]{%d,}' % min_length
        all_strings = [s.decode('utf-8') for s in re.findall(pattern, file_content)]
        
        # Filter for interesting indicators (URLs, IPs, etc)
        indicators = []
        for s in all_strings:
            if "http" in s or "www" in s or re.match(r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}", s):
                indicators.append(f"Network: {s}")
            elif ".dll" in s.lower() or ".exe" in s.lower():
                 indicators.append(f"File/Library: {s}")
                 
        return indicators[:10] # Limit to top 10 interesting strings
    except Exception as e:
        return [f"String extraction error: {str(e)}"]

def analyze_pe(file_content: bytes):
    try:
        pe = pefile.PE(data=file_content)
        info = {
            "machine": hex(pe.FILE_HEADER.Machine),
            "entry_point": hex(pe.OPTIONAL_HEADER.AddressOfEntryPoint),
            "sections": [section.Name.decode().strip('\x00') for section in pe.sections],
            "imports": []
        }
        
        # Extract imports (suspicious APIs)
        if hasattr(pe, 'DIRECTORY_ENTRY_IMPORT'):
            for entry in pe.DIRECTORY_ENTRY_IMPORT:
                for imp in entry.imports:
                    if imp.name:
                        func_name = imp.name.decode()
                        # Flag suspicious APIs
                        if func_name in ["VirtualAlloc", "WriteProcessMemory", "CreateRemoteThread", "ShellExecute", "InternetOpen"]:
                            info["imports"].append(f"Suspicious API: {func_name}")
                            
        return info
    except pefile.PEFormatError:
        return {"error": "Not a valid PE file"}
    except Exception as e:
         return {"error": str(e)}

def extract_features(pe_info, file_content):
    """Extract numerical features for AI model."""
    features = {
        "num_sections": 0,
        "entropy": calculate_entropy(file_content),
        "has_network": 0,
        "has_crypto": 0,
        "has_file_ops": 0,
        "has_registry": 0
    }
    
    if "error" in pe_info:
        return features
        
    features["num_sections"] = len(pe_info.get("sections", []))
    
    # Check imports for capabilities
    # Note: pefile data structure is complex, simplified check here via strings or if available
    # For MVP, we'll check the string dump of imports we already collected or re-parse
    # But since we need boolean flags, let's scan the full import list if we can.
    # Actually, simpler to check the 'imports' list we created in analyze_pe if we expand it,
    # or just scan the raw strings for DLL names as a heuristic proxy for now.
    
    # Heuristic Proxy using file content strings for speed/simplicity in MVP
    s_content = file_content.lower()
    if b"ws2_32.dll" in s_content or b"wininet.dll" in s_content or b"socket" in s_content:
        features["has_network"] = 1
    if b"crypt32.dll" in s_content or b"advapi32.dll" in s_content:
        features["has_crypto"] = 1
    if b"kernel32.dll" in s_content and (b"writefile" in s_content or b"createfile" in s_content):
        features["has_file_ops"] = 1
    if b"regopenkey" in s_content or b"regsetvalue" in s_content:
        features["has_registry"] = 1
        
    return features

async def analyze_file(file_content: bytes, filename: str):
    hashes = calculate_hashes(file_content)
    strings = extract_strings(file_content)
    
    pe_info = {}
    is_pe = False
    
    # Check magic bytes for PE (MZ)
    if file_content.startswith(b'MZ'):
        pe_info = analyze_pe(file_content)
        is_pe = True

    # Simple Verdict Logic
    score = 0
    verdict = "SAFE"
    indicators = []

    # Heuristics
    if is_pe:
        score += 2
        indicators.append("File Type: PE executable")
        if "imports" in pe_info:
             suspicious_count = len(pe_info["imports"])
             score += suspicious_count * 1.5
             indicators.extend(pe_info["imports"])
    
    suspicious_strings = [s for s in strings if "Network" in s]
    if suspicious_strings:
        score += len(suspicious_strings) * 1
        indicators.extend(suspicious_strings)
        
    if score > 5:
        verdict = "MALICIOUS"
    elif score > 2:
        verdict = "SUSPICIOUS"

    
    # AI Classification
    ai_result = {"family": "Unknown", "confidence": 0.0}
    if is_pe:
        features = extract_features(pe_info, file_content)
        ai_result = predict_malware_family(features)
        
        # Boost verdict if AI is confident
        if ai_result["family"] in ["Ransomware", "Trojan", "Spyware"] and ai_result["confidence"] > 80:
             verdict = "MALICIOUS"
             score = max(score, 9)
             indicators.append(f"AI Detection: {ai_result['family']} ({ai_result['confidence']}%)")

    return {
        "filename": filename,
        "hashes": hashes,
        "verdict": verdict,
        "score": min(score, 10), # Cap at 10
        "indicators": indicators,
        "pe_info": pe_info if is_pe else "Not a PE file",
        "ai_classification": ai_result
    }
