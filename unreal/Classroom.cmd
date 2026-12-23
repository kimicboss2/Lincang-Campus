@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint Classroom
if errorlevel 1 pause
