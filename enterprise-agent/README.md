# Enterprise Edition Threat Agent (C++)

This is the high-performance local agent designed for B2B deployment.

## Build Instructions (Windows)

1. Ensure **Visual Studio 2022** and **CMake** are installed.
2. Install **vcpkg** to manage the following C++ dependencies:
   - `openssl`
   - `nlohmann-json`
   - `curl`
   - `onnxruntime`
   - `yara`
   - `lief`

3. Generate the build files:
```bash
mkdir build
cd build
cmake .. -DCMAKE_TOOLCHAIN_FILE=[path-to-vcpkg]/scripts/buildsystems/vcpkg.cmake
cmake --build . --config Release
```

4. The resulting `EnterpriseAgent.exe` will monitor `C:\Users\Public` (configurable in `main.cpp`).

## AI Models
Place your ONNX exported Threat Classification model in `models/threat_classifier_v2.onnx` relative to the executable runtime path.
