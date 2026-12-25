@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto missing
node -e "process.exit(Number(process.versions.node.split('.')[0]) < 22 ? 1 : 0)" || goto missing
if /i "%~1"=="--dev" goto dev
if exist out\index.html if exist out\version.json (
  node scripts\serve.mjs
  if errorlevel 1 goto failed
  exit /b 0
)
:dev
where npm >nul 2>&1 || goto missing
if not exist node_modules\next\package.json (
  call npm ci
  if errorlevel 1 goto failed
)
call npm run dev
if errorlevel 1 goto failed
exit /b 0
:missing
echo Install Node.js 22 or newer from https://nodejs.org/ and reopen this script.
goto failed
:failed
echo Startup failed. Read the error above and README.md.
pause
exit /b 1
