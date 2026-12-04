@echo off
cd /d "%~dp0"
echo Instalando dependencias (so demora na primeira vez)...
call npm install
echo.
echo Iniciando o app. Abra http://localhost:8081 no Chrome.
call npm run web
pause
