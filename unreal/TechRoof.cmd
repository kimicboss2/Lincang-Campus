@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint TechRoof
if errorlevel 1 pause
