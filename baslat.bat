@echo off
title Discord Auto Post Bot
cd /d "%~dp0"
color 0A
echo ==========================================
echo   Discord Auto Post Bot Baslatiliyor...
echo ==========================================
echo.

if not exist node_modules (
    echo [1/2] Gerekli paketler yukleniyor...
    call npm install
    echo.
)

echo [2/2] Bot baslatiliyor...
echo.
node index.js
echo.
echo Bot kapandi. Kapatmak icin bir tusa basin.
pause >nul
