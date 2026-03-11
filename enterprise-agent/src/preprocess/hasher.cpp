#include "hasher.h"
#include <fstream>
#include <vector>
#include <iomanip>
#include <sstream>
#include <cmath>
#include <iostream>

// Use OpenSSL for fast SHA256
#include <openssl/evp.h>

std::string Hasher::CalculateSHA256(const std::string& filePath) {
    std::ifstream file(filePath, std::ios::binary);
    if (!file) return "";

    EVP_MD_CTX* ctx = EVP_MD_CTX_new();
    if (!ctx) return "";

    EVP_DigestInit_ex(ctx, EVP_sha256(), nullptr);

    const size_t bufferSize = 8192; // 8KB chunks
    std::vector<char> buffer(bufferSize);

    while (file.read(buffer.data(), bufferSize)) {
        EVP_DigestUpdate(ctx, buffer.data(), file.gcount());
    }
    // Process final chunk
    EVP_DigestUpdate(ctx, buffer.data(), file.gcount());

    unsigned char hash[EVP_MAX_MD_SIZE];
    unsigned int lengthOfHash = 0;
    EVP_DigestFinal_ex(ctx, hash, &lengthOfHash);
    EVP_MD_CTX_free(ctx);

    std::stringstream ss;
    for (unsigned int i = 0; i < lengthOfHash; ++i) {
        ss << std::hex << std::setw(2) << std::setfill('0') << (int)hash[i];
    }
    return ss.str();
}

double Hasher::CalculateEntropy(const std::string& filePath) {
    std::ifstream file(filePath, std::ios::binary);
    if (!file) return 0.0;

    // Calculate byte frequencies
    std::vector<size_t> frequencies(256, 0);
    size_t totalBytes = 0;
    
    char byte;
    while (file.get(byte)) {
        frequencies[static_cast<unsigned char>(byte)]++;
        totalBytes++;
    }

    if (totalBytes == 0) return 0.0;

    double entropy = 0.0;
    for (size_t count : frequencies) {
        if (count > 0) {
            double p = static_cast<double>(count) / totalBytes;
            entropy -= p * std::log2(p);
        }
    }

    return entropy;
}

std::string Hasher::GetFileType(const std::string& filePath) {
    std::ifstream file(filePath, std::ios::binary);
    if (!file) return "Unknown";

    char header[4] = {0};
    file.read(header, 4);

    // Identify Windows PE Executable (MZ)
    if (header[0] == 'M' && header[1] == 'Z') {
        return "PE32 executable";
    }
    // Identify Linux ELF Executable ()
    else if (header[0] == 0x7f && header[1] == 'E' && header[2] == 'L' && header[3] == 'F') {
        return "ELF executable";
    }

    return "Unknown/Data";
}
