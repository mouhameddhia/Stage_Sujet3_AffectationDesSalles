# Authentication Microservice

This project contains a clean authentication microservice built with Spring Boot.

## Project Structure

```
authentication-microservice/          # Root project (multi-module)
├── auth-service/                    # Authentication microservice module
│   ├── src/main/java/com/authservice/
│   │   ├── AuthServiceApplication.java
│   │   ├── controller/
│   │   ├── service/
│   │   ├── model/
│ │   ├── repository/
│   │   ├── security/
│   │   └── exception/
│   ├── src/main/resources/
│   │   └── application.properties
│   └── build.gradle                 # Inherits from root
├── build.gradle                     # Root build file (configures all modules)
├── settings.gradle                  # Project settings (includes auth-service)
└── README.md                        # This file
```

## Running the Service

### Option 1: From IntelliJ
1. **Open the project** in IntelliJ
2. **Navigate to**: `auth-service/src/main/java/com/authservice/AuthServiceApplication.java`
3. **Right-click** on the file and select "Run 'AuthServiceApplication.main()'"

### Option 2: From Command Line
```bash
cd auth-service
./gradlew bootRun
```

## Database Configuration

The service is configured to use:
- **Database**: `affectation_salles`
- **Table**: `user` (existing table in public schema)
- **Port**: 8081

## What Was Removed

- ❌ **Entire root `src` folder** (was causing all conflicts)
- ❌ Root module duplicate files
- ❌ Conflicting User entities
- ❌ Unused database setup scripts
- ❌ Duplicate configurations
- ❌ Unnecessary documentation files

## Multi-Module Setup

This project is now configured as a **multi-module Gradle project**:
- **Root project**: `authentication-microservice` (parent)
- **Submodule**: `auth-service` (authentication microservice)
- **Shared configuration**: All dependencies and plugins are defined in the root `build.gradle`
- **Clean inheritance**: The `auth-service` module inherits all configuration

## Current Status

✅ **Clean project structure**  
✅ **Single authentication service**  
✅ **Uses existing database**  
✅ **No more conflicts**  
✅ **Proper multi-module setup**  

The service will now run the correct `com.authservice.AuthServiceApplication` and use your existing `affectation_salles.user` table.