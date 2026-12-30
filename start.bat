@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  where py >nul 2>nul
  if errorlevel 1 (
    python -m venv .venv
  ) else (
    py -3 -m venv .venv
  )
)
if not exist ".venv\Scripts\python.exe" goto failed
".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -r requirements.txt
if errorlevel 1 goto failed
set QI_HOST=127.0.0.1
set PORT=8000
echo Quokka Island: http://127.0.0.1:8000/
echo My data: http://127.0.0.1:8000/data
echo Wardrobe: http://127.0.0.1:8000/wardrobe
echo Keep this window open. Press Ctrl+C to stop.
".venv\Scripts\python.exe" launch.py %1
if errorlevel 1 goto failed
exit /b 0
:failed
echo Please check Python 3, the network connection and port 8000. See README.md.
pause
exit /b 1
