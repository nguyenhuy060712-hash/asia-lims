@echo off
chcp 65001 >nul
cd /d "%~dp0app"
title ASIA LIMS - dang chay, DUNG dong cua so nay
if not exist .next\BUILD_ID (echo Chua cai. Bam dup 1-CAI-DAT.bat truoc. & pause & exit /b 1)
echo Phan mem mo tai http://localhost:3000 - dong cua so nay la tat phan mem.
start "" /min cmd /c "timeout /t 4 >nul & start http://localhost:3000"
call npx next start -H 127.0.0.1 -p 3000
pause
