@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   Certificate Verification - Demo
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 18 or newer is required. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)

echo The first run installs dependencies and needs an internet connection.
echo Admin login: admin@example.com / demo1234
echo Keep this window open. Press Ctrl+C to stop the demo.
echo.

rem Open the browser as soon as the server answers (gives up after ~10 minutes).
start "" powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 300; $i++) { try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 'http://localhost:3001/api/health' | Out-Null; Start-Process 'http://localhost:3001/verify'; break } catch { Start-Sleep -Seconds 2 } }"
call npm run demo
if errorlevel 1 (
  echo.
  echo The demo stopped with an error. Review the messages above.
  pause
  exit /b 1
)
endlocal
