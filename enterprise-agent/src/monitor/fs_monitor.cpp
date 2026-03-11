#include "fs_monitor.h"
#include <iostream>

FsMonitor::FsMonitor(const std::string& directory, AgentCore* core) 
    : m_directory(directory), m_hDir(INVALID_HANDLE_VALUE), m_running(false), m_core(core) {
}

FsMonitor::~FsMonitor() {
    Stop();
}

bool FsMonitor::Start() {
    if (m_running) return true;

    m_hDir = CreateFileA(
        m_directory.c_str(),
        FILE_LIST_DIRECTORY,
        FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
        NULL,
        OPEN_EXISTING,
        FILE_FLAG_BACKUP_SEMANTICS,
        NULL
    );

    if (m_hDir == INVALID_HANDLE_VALUE) {
        std::cerr << "[-] Failed to open directory for monitoring. Error: " << GetLastError() << std::endl;
        return false;
    }

    m_running = true;
    m_monitorThread = std::thread(&FsMonitor::MonitorLoop, this);

    std::cout << "[+] Monitoring directory: " << m_directory << std::endl;
    return true;
}

void FsMonitor::Stop() {
    if (m_running) {
        m_running = false;
        // Close handle to unblock ReadDirectoryChangesW
        if (m_hDir != INVALID_HANDLE_VALUE) {
            CloseHandle(m_hDir);
            m_hDir = INVALID_HANDLE_VALUE;
        }
        if (m_monitorThread.joinable()) {
            m_monitorThread.join();
        }
    }
}

void FsMonitor::MonitorLoop() {
    const DWORD bufferSize = 1024 * 1024; // 1 MB buffer
    char* buffer = new char[bufferSize];
    DWORD bytesReturned;

    while (m_running) {
        if (ReadDirectoryChangesW(
            m_hDir,
            buffer,
            bufferSize,
            TRUE, // watch subtree
            FILE_NOTIFY_CHANGE_FILE_NAME | FILE_NOTIFY_CHANGE_DIR_NAME | FILE_NOTIFY_CHANGE_LAST_WRITE,
            &bytesReturned,
            NULL,
            NULL
        )) {
            if (bytesReturned == 0) continue;

            FILE_NOTIFY_INFORMATION* fileInfo = reinterpret_cast<FILE_NOTIFY_INFORMATION*>(buffer);
            do {
                std::wstring fileName(fileInfo->FileName, fileInfo->FileNameLength / sizeof(WCHAR));
                
                // Determine action type
                std::wstring actionStr;
                switch (fileInfo->Action) {
                    case FILE_ACTION_ADDED: actionStr = L"ADDED"; break;
                    case FILE_ACTION_REMOVED: actionStr = L"REMOVED"; break;
                    case FILE_ACTION_MODIFIED: actionStr = L"MODIFIED"; break;
                    case FILE_ACTION_RENAMED_OLD_NAME: actionStr = L"RENAMED (OLD)"; break;
                    case FILE_ACTION_RENAMED_NEW_NAME: actionStr = L"RENAMED (NEW)"; break;
                    default: actionStr = L"UNKNOWN"; break;
                }

                std::wcout << L"[*] File event (" << actionStr << L"): " << fileName << std::endl;

                if (m_core && (actionStr == L"ADDED" || actionStr == L"MODIFIED")) {
                    std::string narrowFile(fileName.begin(), fileName.end());
                    std::string narrowAction(actionStr.begin(), actionStr.end());
                    std::string fullPath = m_directory + "\\" + narrowFile;
                    
                    // Trigger the C++ intelligence pipeline
                    m_core->OnFileAction(fullPath, narrowAction);
                }

                if (fileInfo->NextEntryOffset == 0) break;
                fileInfo = reinterpret_cast<FILE_NOTIFY_INFORMATION*>(reinterpret_cast<char*>(fileInfo) + fileInfo->NextEntryOffset);
            } while (true);
        } else {
            if (m_running) {
                // If it fails but we are running, the buffer might be too small or another error
                std::cerr << "[-] ReadDirectoryChangesW failed. Error: " << GetLastError() << std::endl;
            }
            break;
        }
    }

    delete[] buffer;
}
