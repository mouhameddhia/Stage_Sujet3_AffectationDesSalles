@echo off
echo ========================================
echo Shared Database Setup Script
echo ========================================
echo.

echo This script will help you set up the shared database for all microservices.
echo.

REM Check if PostgreSQL is running
echo Checking PostgreSQL status...
pg_ctl status >nul 2>&1
if %errorlevel% neq 0 (
    echo PostgreSQL is not running. Starting it...
    pg_ctl start
    timeout /t 5 /nobreak >nul
) else (
    echo PostgreSQL is already running.
)

echo.
echo Creating shared database 'affectation_salles'...
psql -U postgres -c "CREATE DATABASE affectation_salles;" 2>nul
if %errorlevel% equ 0 (
    echo Database 'affectation_salles' created successfully.
) else (
    echo Database 'affection_salles' already exists or there was an error.
)

echo.
echo Setting up schemas and tables...
psql -U postgres -d affectation_salles -f setup-shared-database.sql
if %errorlevel% equ 0 (
    echo Database setup completed successfully!
) else (
    echo There was an error during database setup.
    echo Please check the error messages above.
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Verify the database setup by running: psql -U postgres -d affectation_salles
echo 2. Test each microservice individually
echo 3. Check the SHARED_DATABASE_MIGRATION_GUIDE.md for detailed instructions
echo.
pause
