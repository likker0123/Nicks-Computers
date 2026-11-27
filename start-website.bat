@echo off
title Nicks Computers Web Server
echo Starting Nicks Computers Local Server...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
