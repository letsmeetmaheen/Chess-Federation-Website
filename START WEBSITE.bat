@echo off
setlocal
cd /d "%~dp0"

if not exist "%~dp0node.exe" (
  echo Portable Node.js runtime is missing from this package.
  pause
  exit /b 1
)

if not exist "%~dp0node_modules\vite\bin\vite.js" (
  echo Project dependencies are missing from this package.
  pause
  exit /b 1
)

if not exist "%~dp0.env" (
  echo Supabase configuration is missing from this package.
  pause
  exit /b 1
)

"%~dp0node.exe" "%~dp0node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 5173 --open
if errorlevel 1 pause