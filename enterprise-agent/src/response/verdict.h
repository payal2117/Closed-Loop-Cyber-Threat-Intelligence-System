#pragma once

#include <string>

enum class ActionType {
    ALLOW,
    QUARANTINE,
    DELETE_FILE,
    BLOCK,
    ALERT
};

class ThreatResponse {
public:
    static ActionType DetermineAction(const std::string& verdictString);
    
    // Executes the determined action against the suspicious file
    // Returns true on success
    static bool ExecuteAction(ActionType action, const std::string& filePath, const std::string& quarantineDir);
};
