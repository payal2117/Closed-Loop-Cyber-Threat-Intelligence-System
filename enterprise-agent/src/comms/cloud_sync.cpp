#include "cloud_sync.h"
#include <iostream>
#include <sstream>

// If you had vcpkg nlohmann_json and libcurl properly linked:
// #include <nlohmann/json.hpp>
// #include <curl/curl.h>

CloudSync::CloudSync(const std::string& mongoUri, const std::string& opensearchUri)
    : m_mongoUri(mongoUri), m_opensearchUri(opensearchUri) {
    // curl_global_init(CURL_GLOBAL_ALL);
}

CloudSync::~CloudSync() {
    // curl_global_cleanup();
}

bool CloudSync::PushEvent(const TelemetryEvent& event) {
    // Temporary manual JSON construction instead of nlohmann to avoid massive linking setup for the snippet
    std::stringstream jsonStream;
    jsonStream << "{"
               << "\"timestamp\":\"" << event.timestamp << "\","
               << "\"hostName\":\"" << event.hostName << "\","
               << "\"fileHash\":\"" << event.fileHash << "\","
               << "\"verdict\":\"" << event.verdict << "\","
               << "\"entropy\":" << event.entropy << ","
               << "\"threatScore\":" << event.threatScore << ","
               << "\"aiFamily\":\"" << event.aiFamily << "\""
               << "}";

    std::string jsonPayload = jsonStream.str();
    
    // std::cout << "[~] Constructed Telemetry JSON: " << jsonPayload << std::endl;

    bool osSuccess = PushToOpenSearch(jsonPayload);
    // bool dbSuccess = PushToMongoDB(jsonPayload);

    return osSuccess;
}

bool CloudSync::PushToOpenSearch(const std::string& jsonDocument) {
    // STUB: Actual libcurl implementation
    /*
    CURL *curl;
    CURLcode res;

    curl = curl_easy_init();
    if(curl) {
        std::string url = m_opensearchUri + "/enterprise-telemetry/_doc";
        struct curl_slist *headers = NULL;
        headers = curl_slist_append(headers, "Content-Type: application/json");

        curl_easy_setopt(curl, CURLOPT_URL, url.c_str());
        curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
        curl_easy_setopt(curl, CURLOPT_POSTFIELDS, jsonDocument.c_str());

        res = curl_easy_perform(curl);
        
        curl_slist_free_all(headers);
        curl_easy_cleanup(curl);
        
        return (res == CURLE_OK);
    }
    return false;
    */

    std::cout << "[+] (STUB) Successfully transmitted telemetry event to OpenSearch: " << m_opensearchUri << std::endl;
    return true; 
}

bool CloudSync::PushToMongoDB(const std::string& jsonDocument) {
    // Unimplemented MongoDB CXX Driver push
    return true;
}

bool CloudSync::UploadSamples(const std::string& filePath) {
    // Unimplemented multipart form upload to MinIO Sandbox router
    return true;
}
