cmake_minimum_required(VERSION 3.15)
project(EnterpriseThreatAgent CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# -------- ONNX Runtime Path --------
set(ONNXRUNTIME_DIR "C:/onnxruntime")

include_directories(${ONNXRUNTIME_DIR}/include)
link_directories(${ONNXRUNTIME_DIR}/lib)

# -------- Find Packages (vcpkg) --------
find_package(OpenSSL REQUIRED)
find_package(CURL REQUIRED)
find_package(nlohmann_json CONFIG REQUIRED)

# -------- Add Source Directory --------
add_subdirectory(src)
