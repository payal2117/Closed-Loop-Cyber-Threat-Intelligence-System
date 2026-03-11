#include <iostream>
#include <windows.h>
#include "monitor/fs_monitor.h"
#include "core/agent_core.h"

int main() {
    std::cout << "[*] Enterprise Threat Intelligence Agent Initialized." << std::endl;
    
    AgentCore core;
    if (!core.Initialize()) {
        std::cerr << "[-] Core Engine Initialization Failed." << std::endl;
        return 1;
    }

    std::cout << "[*] Starting File System Monitor..." << std::endl;

    // For testing, monitor the user's Desktop or a specific folder. 
    // In production, this monitors the entire system or critical paths.
    FsMonitor fsMonitor("C:\\Users\\Public", &core); // Example safe path for initial dev

    if (!fsMonitor.Start()) {
        std::cerr << "[!] Failed to start File System Monitor." << std::endl;
        return 1;
    }

    std::cout << "[*] Agent is running. Press Ctrl+C to exit." << std::endl;

    // Main event loop
    while (true) {
        Sleep(10000);
    }

    return 0;
}
