@echo off
setlocal

cd /d "%~dp0"

if not exist node_modules (
  echo [Lingo] Dependencies ontbreken, npm install wordt uitgevoerd...
  call npm install
  if errorlevel 1 (
    echo [Lingo] npm install mislukt.
    pause
    exit /b 1
  )
)

set "PORT_PID="
for /f %%P in ('powershell -NoProfile -Command "$conn = Get-NetTCPConnection -LocalPort 4310 -State Listen -ErrorAction SilentlyContinue; if ($conn) { $conn[0].OwningProcess }"') do set "PORT_PID=%%P"

if defined PORT_PID (
  echo [Lingo] Poort 4310 is bezet door PID %PORT_PID%. Proces wordt gestopt...
  powershell -NoProfile -Command "Stop-Process -Id %PORT_PID% -Force -ErrorAction SilentlyContinue"
  timeout /t 1 >nul
)

echo [Lingo] Server wordt gestart op http://localhost:4310
call npm start

if errorlevel 1 (
  echo [Lingo] Server is gestopt met een fout.
  pause
)

endlocal
