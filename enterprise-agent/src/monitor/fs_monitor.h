#pragma once

#include <string>
#include <windows.h>
#include <thread>
#include <atomic>
#include "../core/agent_core.h"

class FsMonitor {
public:
    explicit FsMonitor(const std::string& directory, AgentCore* core);
    ~FsMonitor();

    bool Start();
    void Stop();

private:
    void MonitorLoop();

    std::string m_directory;
    HANDLE m_hDir;
    std::atomic<bool> m_running;
    std::thread m_monitorThread;
    AgentCore* m_core;
};
