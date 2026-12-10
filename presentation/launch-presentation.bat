@echo off
setlocal
set "GREEN_HORIZON_PYTHON=%~dp0..\.venv\Scripts\python.exe"
if exist "%GREEN_HORIZON_PYTHON%" (
    "%GREEN_HORIZON_PYTHON%" "%~dp0launch.py" %*
) else (
    python "%~dp0launch.py" %*
)
exit /b %errorlevel%
