#pragma once

#include <string>
#include <vector>

struct StaticAnalysisResult {
    bool isPacked;
    bool yaraMatch;
    std::vector<std::string> suspiciousImports;
};

class StaticEngine {
public:
    StaticEngine();
    ~StaticEngine();

    // Performs static analysis on a given binary file
    StaticAnalysisResult Analyze(const std::string& filePath);

private:
    // Uses libyara / YARA C API to run rule matches
    bool CheckYaraRules(const std::string& filePath);
    
    // Uses LIEF library to extract PE imports
    std::vector<std::string> ExtractImports(const std::string& filePath);
    
    // Checks high-entropy sections or known packer section names (e.g., UPX0)
    bool CheckIfPacked(const std::string& filePath);
};
