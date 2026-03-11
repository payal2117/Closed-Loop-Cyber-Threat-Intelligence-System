#pragma once

#include <string>
#include "../preprocess/hasher.h"
#include "../analysis/static_engine.h"
#include "../analysis/heuristic_engine.h"
#include "../ai/onnx_inference.h"
#include "../response/verdict.h"
#include "../comms/cloud_sync.h"

class AgentCore {
public:
    AgentCore();
    ~AgentCore();

    // Initializes all inference engines, hooks, and sync databases
    bool Initialize();

    // Triggered by FsMonitor when a suspicious file event occurs
    void OnFileAction(const std::string& filePath, const std::string& actionStr);

private:
    StaticEngine m_staticEngine;
    HeuristicEngine m_heuristicEngine;
    AiInference* m_aiInference;
    CloudSync* m_cloudSync;
};
