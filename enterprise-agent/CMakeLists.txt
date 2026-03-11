cmake_minimum_required(VERSION 3.15)
project(EnterpriseThreatAgent CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find and link required packages later (OpenSSL, nlohmann_json, etc)

# Add source directory
add_subdirectory(src)
