#!/bin/bash
# trace_runner.sh

# Target malware file mapped into container
MALWARE_BIN="/sandbox/target.bin"
REPORT_FILE="/sandbox/report.json"

if [ ! -f "$MALWARE_BIN" ]; then
    echo '{"error": "No malware binary found at /sandbox/target.bin"}' > $REPORT_FILE
    exit 1
fi

chmod +x $MALWARE_BIN

# Detect if binary is Windows PE
file_type=$(file -b $MALWARE_BIN)
echo "[*] Detected file type: $file_type"

echo "[*] Starting execution trace..."
timeout 30s strace -o /sandbox/strace.log -f -e trace=file,network,process $MALWARE_BIN

# If it is a Windows PE, run via wine (simplified for demo)
if [[ "$file_type" == *"PE32"* ]]; then
    echo "[*] Executing via Wine..."
    timeout 30s strace -o /sandbox/strace_wine.log -f -e trace=file,network,process wine $MALWARE_BIN
fi

echo "[*] Execution complete."
# For now, just indicate completion. A real sandbox parses the strace log into a JSON report.
echo '{"status": "completed", "logs_extracted": true}' > $REPORT_FILE
