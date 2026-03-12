file(GLOB_RECURSE SOURCES "*.cpp")

add_executable(EnterpriseAgent ${SOURCES})

# Include directories relative to src
target_include_directories(EnterpriseAgent
    PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}
)

# -------- Link Libraries --------
target_link_libraries(EnterpriseAgent
    PRIVATE

    # Windows system libraries
    kernel32
    user32
    advapi32
    Ws2_32

    # AI inference
    onnxruntime

    # Cryptography
    OpenSSL::SSL
    OpenSSL::Crypto

    # HTTP communication
    CURL::libcurl

    # JSON parsing
    nlohmann_json::nlohmann_json
)