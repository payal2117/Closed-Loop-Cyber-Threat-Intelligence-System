#pragma once

#include <string>

class Hasher {
public:
    // Calculates the SHA-256 hash of a file using OpenSSL
    static std::string CalculateSHA256(const std::string& filePath);
    
    // Calculates Shannon Entropy of the file (0.0 to 8.0)
    static double CalculateEntropy(const std::string& filePath);
    
    // Uses libmagic (or a fallback heuristic) to determine file type
    static std::string GetFileType(const std::string& filePath);
};
