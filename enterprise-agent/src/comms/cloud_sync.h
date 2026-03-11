#pragma once

#include <string>

struct TelemetryEvent {
    std::string timestamp;
    std::string hostName;
    std::string fileHash;
    std::string verdict;
    double entropy;
    int threatScore;
    std::string aiFamily;
};

class CloudSync {
public:
    CloudSync(const std::string& mongoUri, const std::string& opensearchUri);
    ~CloudSync();

    bool PushEvent(const TelemetryEvent& event);
    bool UploadSamples(const std::string& filePath);

private:
    std::string m_mongoUri;
    std::string m_opensearchUri;
    
    // Internal routines leveraging libcurl
    bool PushToMongoDB(const std::string& jsonDocument);
    bool PushToOpenSearch(const std::string& jsonDocument);
};
