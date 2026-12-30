@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint Track
if errorlevel 1 pause
