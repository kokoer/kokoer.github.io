@echo off
rem Start the local server for this site, then open it in the browser.
cd /d "%~dp0"
start "" "http://127.0.0.1:8787/"
python -m http.server 8787 --bind 127.0.0.1
