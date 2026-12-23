@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -Overview
if errorlevel 1 pause
