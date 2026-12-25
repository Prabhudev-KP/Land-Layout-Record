@echo off
setlocal
cd /d "%~dp0"
call npm ci && call npm test && call npm run lint && call npm run build && call npm run verify:build
if errorlevel 1 (
  echo Build failed. Read the error above.
  pause
  exit /b 1
)
echo Build complete. Run start-windows.bat to preview.
