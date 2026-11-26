@echo off
setlocal
set "DIR=%~dp0"
"%DIR%bin\runtime\node.exe" "%DIR%bin\cli.mjs" keepalive off
echo.
pause
