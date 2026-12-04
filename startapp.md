# Single-File Zero-Config App Launcher (`start.bat`) // Best Practice & Prompt Template

This document provides the standard architectural pattern, ready-to-use batch/shell scripts, and an AI prompt template to implement self-contained, one-click application launchers across web projects.

---

## 1. 📋 The Problem & Best Practice Pattern

### Common Failure Modes in Multi-Script Setups:
- Requiring users to run `setup.bat` first leads to confusion, skipped steps, or forgotten builds.
- Windows CMD does not automatically find Node.js if PATH is misconfigured or if running from fresh installations.
- Missing `node_modules\.bin` in PATH causes `'command not recognized'` errors for tools like `vite` or `tsx`.
- Windows `timeout` command crashes in background subshells with `"Input redirection is not supported"`.
- Launchers that execute and close immediately leave users without terminal error visibility.

### The Single-File Launcher Pattern:
1. **Directory Anchoring**: Always locks working directory to `%~dp0` (current script directory).
2. **Auto-Path Discovery**: Checks common Windows installation paths for `node.exe` and `npm.cmd` and appends `%CD%\node_modules\.bin` to the active session `PATH`.
3. **Environment & Storage Gap Fulfillment**: Automatically provisions required folders (`data/`, `logs/`, `uploads/`) and `.env` configuration.
4. **Self-Healing Dependencies**: Verifies `node_modules`; if absent, runs `npm install` automatically with `--legacy-peer-deps` fallback.
5. **Direct Vite Browser Binding**: Executes `npx vite --port 3000 --open` which automatically boots the server, binds to port 3000, opens the system's default browser, and keeps the terminal process alive.
6. **Graceful Exit Trap**: Traps process exit with `pause >nul` so error logs are never lost if the server stops.

---

## 2. 🤖 Reusable AI Agent Prompt

Copy and paste this prompt into any AI agent, coding assistant, or developer task to reproduce this setup:

```markdown
Please implement a robust, zero-configuration, single-file application launcher for this project following industry best practices:

1. **Create `start.bat` (Windows All-in-One Launcher)**:
   - Force working directory to the script's root using `cd /d "%~dp0"`.
   - Auto-detect Node.js in standard Windows paths (`C:\Program Files\nodejs`, `%LOCALAPPDATA%\Programs\nodejs`, `%APPDATA%\npm`) if not already present on `PATH`.
   - Inject `%CD%\node_modules\.bin` into the session `PATH`.
   - Verify Node.js presence and display clear error guidance if missing.
   - Automatically create required runtime directories (`data`, `logs`, `uploads`) and generate `.env` from `.env.example` if `.env` does not exist.
   - Check if `node_modules` exists; if missing, automatically run `npm install --no-audit --fund=false` (with automatic fallback to `--legacy-peer-deps` on failure).
   - Launch the development server using `call npx vite --port 3000 --open` to automatically open the default web browser while keeping the terminal window open and streaming live logs.
   - Include a graceful exit pause (`pause >nul`) so the terminal does not close abruptly if stopped.

2. **Create `start.sh` (Linux / macOS Launcher)**:
   - Provide an equivalent Unix shell script that handles directory creation, `.env` initialization, missing dependency installation, and executes `npx vite --port 3000 --open`.

3. **Workspace Cleanup**:
   - Remove any separate, redundant `setup.bat` or `setup.sh` files to ensure a single, streamlined entry point.

4. **Documentation**:
   - Update `README.md` to reflect the one-click `start.bat` (Windows) and `start.sh` (macOS/Linux) workflow.
```

---

## 3. 💻 Reference Implementation (`start.bat`)

```bat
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

title Application Launcher
color 0B
cls

echo ============================================================================
echo                      APPLICATION LAUNCHER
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
```

---

## 4. 🐧 Reference Implementation (`start.sh`)

```bash
#!/usr/bin/env bash
set -e

# Force working directory to script location
cd "$(dirname "$0")"

# Inject local node_modules/.bin to PATH
export PATH="./node_modules/.bin:$PATH"

# 1. Environment & storage checks
mkdir -p data logs uploads
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    cp .env.example .env
fi

# 2. Check and install dependencies if missing
if [ ! -d "node_modules" ]; then
    echo "[INFO] node_modules not found. Installing dependencies..."
    npm install --no-audit --fund=false
fi

# 3. Launch Vite server and open browser
echo "============================================================================"
echo "  Launching Application on Port 3000..."
echo "============================================================================"
npx vite --port 3000 --open
```
