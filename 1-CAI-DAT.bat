@echo off
chcp 65001 >nul
cd /d "%~dp0app"
title Cai dat ASIA LIMS (ban demo)
where node >nul 2>nul
if errorlevel 1 (
  echo May chua co Node.js. Dang cai ban LTS bang winget, co the hien hoi cho phep...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  echo.
  echo Cai Node.js xong thi DONG cua so nay va bam dup 1-CAI-DAT.bat lan nua.
  echo Neu cai khong duoc: tai ban LTS tai https://nodejs.org
  pause
  exit /b 1
)
node -e "const v=process.versions.node.split('.').map(Number);process.exit(v[0]>22||(v[0]==22&&v[1]>=15)?0:1)"
if errorlevel 1 (echo Node.js cu qua, can ban 22.15 tro len: https://nodejs.org & pause & exit /b 1)
echo [1/3] Tai thu vien (can mang, vai phut)...
call npm ci --no-audit --no-fund
if errorlevel 1 goto loi
echo [2/3] Nap du lieu demo...
call npm run demo:cai
if errorlevel 1 goto loi
echo [3/3] Dung phan mem (1-3 phut)...
call npm run build
if errorlevel 1 goto loi
echo.
echo XONG. Bam dup 2-CHAY-PHAN-MEM.bat de mo.
pause
exit /b 0
:loi
echo.
echo CO LOI. Chup man hinh nay gui nguoi phu trach phan mem.
pause
exit /b 1
