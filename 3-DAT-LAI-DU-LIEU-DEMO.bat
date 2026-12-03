@echo off
chcp 65001 >nul
cd /d "%~dp0app"
title Dat lai du lieu demo
echo Dua du lieu ve nhu luc moi cai. Du lieu hien tai duoc doi ten giu lai, khong xoa.
echo TAT phan mem (cua so 2-CHAY-PHAN-MEM) truoc khi tiep tuc.
pause
call npm run demo:cai -- --dat-lai
pause
