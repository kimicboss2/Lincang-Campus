@echo off
pwsh.exe -NoProfile -File "%~dp0ChooseDorm.ps1"
if errorlevel 1 pause
