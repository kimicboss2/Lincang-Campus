@echo off
pwsh.exe -NoProfile -File "%~dp0Play.ps1" -StartPoint Deck
if errorlevel 1 pause
