#include "heuristic_engine.h"

HeuristicEngine::HeuristicEngine() {}

int HeuristicEngine::EvaluateBehaviors(bool processInjection, bool registryAutorun, bool encryptionActivity, int networkConnections) {
    int score = 0;

    // Weightings as defined in Phase 6 requirements
    if (processInjection) {
        score += 40;
    }

    if (registryAutorun) {
        score += 30;
    }

    if (encryptionActivity) {
        // Very high indicator of ransomware
        score += 80;
    }

    // Incremental penalty for excessive beaconing
    if (networkConnections > 5) {
        score += 20;
    } else if (networkConnections > 0) {
        score += (networkConnections * 2); 
    }

    return score;
}

std::string HeuristicEngine::GetVerdict(int score) {
    if (score >= THRESHOLD_MALICIOUS) {
        return "MALICIOUS";
    } else if (score >= THRESHOLD_SUSPICIOUS) {
        return "SUSPICIOUS";
    }
    return "ALLOW";
}
