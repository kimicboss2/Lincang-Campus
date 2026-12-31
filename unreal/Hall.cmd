@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint Hall
if errorlevel 1 pause
