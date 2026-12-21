@echo off
setlocal
cd /d "%~dp0"
echo Starting AquaTrace. Keep this window open. Press Ctrl+C to stop.
where py.exe >nul 2>nul
if errorlevel 1 (
    python scripts\setup.py --preview
) else (
    py -3 scripts\setup.py --preview
)
if errorlevel 1 (
    echo Check the Python and Node.js requirements in README.md.
    pause
    exit /b 1
)
