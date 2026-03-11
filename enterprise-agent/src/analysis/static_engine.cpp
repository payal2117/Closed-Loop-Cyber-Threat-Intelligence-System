#include "static_engine.h"
#include <iostream>
#include <fstream>
#include <algorithm>

StaticEngine::StaticEngine() {
    // Initialization for YARA or LIEF could go here
}

StaticEngine::~StaticEngine() {}

StaticAnalysisResult StaticEngine::Analyze(const std::string& filePath) {
    StaticAnalysisResult result;
    result.isPacked = CheckIfPacked(filePath);
    result.suspiciousImports = ExtractImports(filePath);
    result.yaraMatch = CheckYaraRules(filePath);
    return result;
}

bool StaticEngine::CheckYaraRules(const std::string& filePath) {
    // TODO: Integrate actual libyara C API.
    // For now, doing a basic substring search for a "signature"
    std::ifstream file(filePath, std::ios::binary);
    if (!file) return false;

    // A very naive stub: True YARA integration requires loading compiled rules
    // Simulating a signature match:
    return false; // Safely defaulting to false for the stub
}

std::vector<std::string> StaticEngine::ExtractImports(const std::string& filePath) {
    std::vector<std::string> foundSuspicious;
    std::ifstream file(filePath, std::ios::binary);
    if (!file) return foundSuspicious;

    // TODO: Integrate LIEF (https://lief-project.github.io/) to accurately parse PE headers.
    // Stub implementation: scanning the file coarsely for suspicious strings
    
    std::string content((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
    
    std::vector<std::string> watchList = {
        "CreateRemoteThread", "VirtualAllocEx", "WriteProcessMemory", 
        "NtCreateProcess", "LoadLibraryA", "GetProcAddress"
    };

    for (const auto& func : watchList) {
        if (content.find(func) != std::string::npos) {
            foundSuspicious.push_back(func);
        }
    }

    return foundSuspicious;
}

bool StaticEngine::CheckIfPacked(const std::string& filePath) {
    std::ifstream file(filePath, std::ios::binary);
    if (!file) return false;

    std::string content((std::istreambuf_iterator<char>(file)), std::istreambuf_iterator<char>());
    
    // Stub: Look for UPX section names
    if (content.find("UPX0") != std::string::npos || content.find("UPX1") != std::string::npos) {
        return true;
    }

    return false;
}
