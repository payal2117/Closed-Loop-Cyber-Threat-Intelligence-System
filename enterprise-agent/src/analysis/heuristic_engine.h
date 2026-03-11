#pragma once

#include <string>

class HeuristicEngine {
public:
    HeuristicEngine();

    // Scores suspicious behavior to form a mathematical threat verdict
    int EvaluateBehaviors(bool processInjection, bool registryAutorun, bool encryptionActivity, int networkConnections);
    
    // Translates numerical score into a standard string verdict
    std::string GetVerdict(int score);

private:
    const int THRESHOLD_MALICIOUS = 70;
    const int THRESHOLD_SUSPICIOUS = 40;
};
