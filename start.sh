#!/usr/bin/env bash
# ============================================================================
# CSA-AISMM x CMMI v3.0 Assessment Engine - Launcher (start.sh)
# ============================================================================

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
echo "  Launching CSA-AISMM Assessment Engine on Port 3000..."
echo "============================================================================"
npx vite --port 3000 --open
