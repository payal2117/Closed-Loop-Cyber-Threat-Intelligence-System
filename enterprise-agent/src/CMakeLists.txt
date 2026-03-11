file(GLOB_RECURSE SOURCES "*.cpp")

add_executable(EnterpriseAgent ${SOURCES})

# Windows specific libraries
target_link_libraries(EnterpriseAgent PRIVATE kernel32 user32 advapi32 Ws2_32)

# Include directories relative to src
target_include_directories(EnterpriseAgent PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})
