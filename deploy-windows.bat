@echo off
setlocal
cd /d "%~dp0"
call npm ci && call npm run deploy
if errorlevel 1 (
  echo Deployment failed. Read the error above.
  pause
  exit /b 1
)
