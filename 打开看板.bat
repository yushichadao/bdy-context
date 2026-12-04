@echo off
chcp 65001 >nul
setlocal
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo 需要管理员权限，正在申请提权。
  powershell -NoProfile -WindowStyle Hidden -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b 1
)
set "DIR=%~dp0"
"%DIR%bin\runtime\node.exe" "%DIR%bin\cli.mjs" open --days 365 --limit 600
echo.
pause
