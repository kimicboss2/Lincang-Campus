@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint Dorm504
if errorlevel 1 pause
