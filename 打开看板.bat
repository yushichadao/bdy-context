@echo off
setlocal
set "DIR=%~dp0"
"%DIR%bin\runtime\node.exe" "%DIR%bin\cli.mjs" open --days 365 --limit 600
echo.
pause
