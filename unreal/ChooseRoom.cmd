@echo off
pwsh.exe -NoProfile -File "%~dp0ChooseRoom.ps1"
if errorlevel 1 pause
