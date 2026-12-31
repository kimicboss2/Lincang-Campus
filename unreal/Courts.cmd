@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint Courts
if errorlevel 1 pause
