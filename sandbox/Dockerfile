FROM debian:bullseye-slim

# Avoid user interaction during apt installations
ENV DEBIAN_FRONTEND=noninteractive

# Update system and install tracing/analysis tools
RUN dpkg --add-architecture i386 && \
    apt-get update && apt-get install -y \
    strace \
    ltrace \
    tcpdump \
    procps \
    python3 \
    wine \
    wine32 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Set working directory for malware execution
WORKDIR /sandbox

# Script to inject and trace the payload
COPY trace_runner.sh /sandbox/
RUN chmod +x /sandbox/trace_runner.sh

ENTRYPOINT ["/sandbox/trace_runner.sh"]
