@echo off
title TOEIC 90-Day Personal Learning OS
cd /d "%~dp0"
if not exist "node_modules" (
  echo Lan dau khoi dong: dang cai dat thu vien npm...
  call npm install
)
if not exist "dist" (
  echo Dang dong goi ung dung lan dau...
  call npm run build
)
echo Dang khoi dong Web Tu Hoc TOEIC 90 Ngay...
echo Trinh duyet se tu dong mo http://localhost:4173
start "" cmd /c "timeout /t 2 >nul & start http://localhost:4173"
call npx vite preview --host 127.0.0.1 --port 4173
pause
