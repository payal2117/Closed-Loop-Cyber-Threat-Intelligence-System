#pragma once

#include <string>
#include <vector>

struct InferenceResult {
    std::string family;    // e.g. "Trojan", "Ransomware", "Benign"
    float confidence;      // e.g. 0.95 (95%)
};

class AiInference {
public:
    explicit AiInference(const std::string& modelPath);
    ~AiInference();

    // Runs a prediction given an extracted feature vector
    // Vector shape depends on the trained XGBoost / Random Forest model
    InferenceResult Predict(const std::vector<float>& featureVector);

private:
    std::string m_modelPath;
    
    // Internal ONNX Runtime pointers
    void* m_env;
    void* m_session;
};
