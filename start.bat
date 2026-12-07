@echo off
rem Author: Wei Peng  Student ID: 24001011115  Date: 2026-12-03
rem Start the BLUE CUP coffee site: install deps, init database, run server, open browser
title BLUE CUP Coffee - Local Server
cd /d "%~dp0backend"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install Node.js first.
  pause
  exit /b 1
)

if not exist "node_modules\express" (
  echo [1/3] Installing dependencies...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo [ERROR] npm install failed. Please check your network.
    pause
    exit /b 1
  )
)

if not exist "db\coffee.db" (
  echo [2/3] Initializing database...
  call node db\seed.js
)

echo [3/3] Starting server: http://localhost:3000
echo Admin: admin / admin123    User: weipeng / user123
echo Close this window to stop the server.
echo.
start "" cmd /c "timeout /t 2 >nul & start "" http://localhost:3000"
node server.js

echo.
echo Server stopped.
pause
