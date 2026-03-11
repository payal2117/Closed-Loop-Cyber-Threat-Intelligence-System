#include "agent_core.h"
#include <iostream>
#include <vector>

AgentCore::AgentCore() : m_aiInference(nullptr), m_cloudSync(nullptr) {}

AgentCore::~AgentCore() {
    delete m_aiInference;
    delete m_cloudSync;
}

bool AgentCore::Initialize() {
    // In production, endpoints and model paths are fetched via config or cloud registry
    m_aiInference = new AiInference("models/threat_classifier_v2.onnx");
    m_cloudSync = new CloudSync("mongodb://api:27017", "http://opensearch:9200");
    
    std::cout << "[+] Enterprise Defense Core Initialized successfully." << std::endl;
    return true;
}

void AgentCore::OnFileAction(const std::string& filePath, const std::string& actionStr) {
    if (actionStr != "ADDED" && actionStr != "MODIFIED") return;
    
    std::cout << "\n[===========================================]" << std::endl;
    std::cout << "[***] Analysing File Event: " << filePath << std::endl;

    // 1. Pre-Processing Layer
    std::string fileHash = Hasher::CalculateSHA256(filePath);
    double entropy = Hasher::CalculateEntropy(filePath);
    std::string fileType = Hasher::GetFileType(filePath);

    // Filter to only scan executables explicitly for this enterprise scope
    if (fileType != "PE32 executable" && fileType != "ELF executable") {
        std::cout << "      [-] Ignoring non-executable file type: " << fileType << std::endl;
        return;
    }

    std::cout << "      [1] PRE-PROCESS -> Hash: " << (fileHash.empty() ? "N/A" : fileHash) << ", Entropy: " << entropy << std::endl;

    // 2. Static Analysis Engine
    StaticAnalysisResult staticRes = m_staticEngine.Analyze(filePath);
    std::cout << "      [2] STATIC -> Packed: " << (staticRes.isPacked ? "Yes" : "No") << ", YARA Match: " << (staticRes.yaraMatch ? "Yes" : "No") << std::endl;

    // 3. Behavioral Engine Scoring (Simulating hooks result)
    int heuristicScore = m_heuristicEngine.EvaluateBehaviors(false, false, (entropy > 7.5), 0);
    std::cout << "      [3] HEURISTIC -> Engine Score: " << heuristicScore << std::endl;

    // 4. ML / AI Classification
    std::vector<float> features = { 
        (float)staticRes.suspiciousImports.size(), 
        (float)entropy, 
        (float)staticRes.isPacked, 
        (float)heuristicScore 
    };
    
    InferenceResult aiRes = m_aiInference->Predict(features);
    std::cout << "      [4] AI CORE -> Family classification: " << aiRes.family << " (" << (aiRes.confidence * 100) << "% confidence)" << std::endl;

    // 5. Verdict & Endpoint Response
    std::string finalVerdict = m_heuristicEngine.GetVerdict(heuristicScore);
    if (aiRes.family == "Ransomware" || aiRes.family == "Trojan") {
        finalVerdict = "MALICIOUS";
    }

    ActionType action = ThreatResponse::DetermineAction(finalVerdict);
    ThreatResponse::ExecuteAction(action, filePath, "C:\\ProgramData\\EnterpriseSecurity\\Quarantine");

    // 6. Live Dashboard Telemetry Feed (Cloud Intelligence)
    TelemetryEvent event;
    event.timestamp = "2026-03-12T00:03:15Z"; // Replace with dynamic ISO string
    event.hostName = "WIN-ENTERPRISE-NODE";
    event.fileHash = fileHash;
    event.verdict = finalVerdict;
    event.entropy = entropy;
    event.threatScore = heuristicScore;
    event.aiFamily = aiRes.family;

    m_cloudSync->PushEvent(event);
    std::cout << "[===========================================]\n" << std::endl;
}
