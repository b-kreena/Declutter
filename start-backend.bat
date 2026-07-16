@echo off
cd /d "%~dp0backend"
call venv\Scripts\activate
echo Starting Declutter API on http://localhost:8000
uvicorn main:app --reload --port 8888
