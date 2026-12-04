@echo off
setlocal enabledelayedexpansion

:: Force working directory to script location
cd /d "%~dp0"

:: Auto-detect Node.js in standard Windows paths if not already in system PATH
where node >nul 2>&1
if %errorlevel% neq 0 (
    if exist "C:\Program Files\nodejs\node.exe" set "PATH=C:\Program Files\nodejs;%PATH%"
    if exist "C:\Program Files (x86)\nodejs\node.exe" set "PATH=C:\Program Files (x86)\nodejs;%PATH%"
    if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
    if exist "%APPDATA%\npm" set "PATH=%APPDATA%\npm;%PATH%"
)

:: Inject local node_modules\.bin directly to PATH
set "PATH=%CD%\node_modules\.bin;%PATH%"

title CSA-AISMM x CMMI Assessment Engine - Application Launcher
color 0B
cls

echo ============================================================================
echo      CSA-AISMM x CMMI v3.0 AI SECURITY & COMPLIANCE PLATFORM
echo ============================================================================
echo.

:: ----------------------------------------------------------------------------
:: 1. PREREQUISITE & ENVIRONMENT INITIALIZATION
:: ----------------------------------------------------------------------------
echo [1/3] Checking Node.js environment and runtime directories...

where node >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo [CRITICAL ERROR] Node.js is not installed or not found on your system PATH!
    echo Please download and install Node.js LTS from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: Ensure runtime storage directories exist
if not exist "data" mkdir "data" >nul 2>&1
if not exist "logs" mkdir "logs" >nul 2>&1
if not exist "uploads" mkdir "uploads" >nul 2>&1

:: Ensure .env exists
if not exist ".env" (
    if exist ".env.example" (
        copy /y ".env.example" ".env" >nul
        echo   + Created .env from .env.example
    ) else (
        (
            echo PORT=3000
            echo HOST=0.0.0.0
            echo NODE_ENV=development
        ) > ".env"
        echo   + Created default .env configuration
    )
)
echo   [OK] Environment directories verified.
echo.

:: ----------------------------------------------------------------------------
:: 2. CHECK & INSTALL DEPENDENCIES IF MISSING
:: ----------------------------------------------------------------------------
echo [2/3] Checking application dependencies (node_modules)...

if not exist "node_modules" (
    color 0E
    echo.
    echo ============================================================================
    echo [ACTION REQUIRED] 'node_modules' not found. Installing dependencies...
    echo ============================================================================
    echo.
    call npm install --no-audit --fund=false
    if !errorlevel! neq 0 (
        echo.
        echo [NOTICE] Retrying npm install with --legacy-peer-deps...
        call npm install --legacy-peer-deps --no-audit --fund=false
        if !errorlevel! neq 0 (
            color 0C
            echo.
            echo [ERROR] Dependency installation failed. Please check your internet connection.
            echo.
            pause
            exit /b 1
        )
    )
    color 0B
    echo.
    echo   [OK] Dependencies installed successfully.
) else (
    echo   [OK] 'node_modules' is present.
)
echo.

:: ----------------------------------------------------------------------------
:: 3. EXECUTE VITE ENGINE & OPEN BROWSER
:: ----------------------------------------------------------------------------
echo [3/3] Launching application on Port 3000 and opening browser...
echo ============================================================================
echo   SERVER TARGET : http://localhost:3000
echo   ------------------------------------------------------------------------
echo   - The browser window will open automatically.
echo   - KEEP THIS TERMINAL OPEN while using the application.
echo   - Press Ctrl+C to stop the application server.
echo ============================================================================
echo.

:: Execute Vite development server with auto-open on Port 3000
call npx vite --port 3000 --open

echo.
echo ============================================================================
echo   Application server stopped.
echo ============================================================================
echo.
echo Press any key to close this terminal window...
pause >nul
exit /b 0
