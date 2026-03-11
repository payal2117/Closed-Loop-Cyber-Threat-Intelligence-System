#include "verdict.h"
#include <windows.h>
#include <iostream>

ActionType ThreatResponse::DetermineAction(const std::string& verdictString) {
    if (verdictString == "MALICIOUS") return ActionType::QUARANTINE;
    if (verdictString == "SUSPICIOUS") return ActionType::BLOCK; // Block execution
    if (verdictString == "ALLOW") return ActionType::ALLOW;
    
    return ActionType::ALERT;
}

bool ThreatResponse::ExecuteAction(ActionType action, const std::string& filePath, const std::string& quarantineDir) {
    if (action == ActionType::ALLOW) return true;

    if (action == ActionType::QUARANTINE) {
        std::cout << "\n[!] EXECUTING THREAT RESPONSE: QUARANTINE" << std::endl;
        
        // Ensure the directory exists
        CreateDirectoryA(quarantineDir.c_str(), NULL);
        
        // Extract original file name
        size_t lastSlash = filePath.find_last_of('\\');
        std::string fileName = (lastSlash == std::string::npos) ? filePath : filePath.substr(lastSlash + 1);
        
        std::string targetPath = quarantineDir + "\\" + fileName + ".quarantine";
        
        // Move file
        if (MoveFileExA(filePath.c_str(), targetPath.c_str(), MOVEFILE_REPLACE_EXISTING)) {
            std::cout << "[+] Successfully moved malicious payload to isolated quarantine." << std::endl;
            return true;
        } else {
            std::cerr << "[-] Failed to quarantine file. Error: " << GetLastError() << std::endl;
            
            // Fallback: Delete
            std::cout << "    Attempting emergency deletion fallback..." << std::endl;
            if (DeleteFileA(filePath.c_str())) {
                std::cout << "[+] Deleted malicious payload." << std::endl;
                return true;
            } else {
                std::cerr << "[-] Failed to delete file. Threat remains active!" << std::endl;
                return false;
            }
        }
    }

    if (action == ActionType::DELETE_FILE) {
        std::cout << "\n[!] EXECUTING THREAT RESPONSE: DELETE" << std::endl;
        if (DeleteFileA(filePath.c_str())) {
            std::cout << "[+] Malicious payload neutralized and deleted." << std::endl;
            return true;
        } else {
            std::cerr << "[-] Failed to delete file. Error: " << GetLastError() << std::endl;
            return false;
        }
    }

    return true;
}
