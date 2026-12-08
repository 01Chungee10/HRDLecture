@echo off
setlocal
title HRD x AI - Windows local lesson
cd /d "%~dp0"
for /f "delims=" %%P in ('powershell.exe -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine')+';'+[Environment]::GetEnvironmentVariable('Path','User')"') do set "PATH=%%P"
set "HRD_PYTHON=py -3.11"
%HRD_PYTHON% -c "import sys; assert sys.version_info >= (3,9)" >nul 2>&1
if not errorlevel 1 goto python_ready
set "HRD_PYTHON=py -3"
%HRD_PYTHON% -c "import sys; assert sys.version_info >= (3,9)" >nul 2>&1
if not errorlevel 1 goto python_ready
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" (
  set HRD_PYTHON="%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
  goto python_ready
)
echo Python 3.11 is required to open the local workshop.
echo Install Python from https://www.python.org/downloads/windows/ and try again.
echo The online workshop is available at https://01chungee10.github.io/HRDLecture/
pause
exit /b 1
:python_ready
if /i "%~1"=="--check" goto check_tools
echo HRD x AI workshop - opening the shared lesson page
echo Keep this window open during the workshop. Press Ctrl+C to stop.
%HRD_PYTHON% -c "from pathlib import Path; import runpy,sys; p=next(Path('.').glob('09_*/05_*.py')); sys.argv=[str(p),'--open']; runpy.run_path(str(p),run_name='__main__')"
if errorlevel 1 pause
exit /b
:check_tools
%HRD_PYTHON% --version
git --version
node --version
call npm.cmd --version
call codex.cmd --version
call codex.cmd login status
echo.
echo ChatGPT desktop app:
powershell.exe -NoProfile -Command "if (Get-StartApps | Where-Object {$_.Name -eq 'ChatGPT'}) {'ChatGPT installed'} else {'ChatGPT not detected - https://chatgpt.com/download/'}"
echo.
echo Office desktop apps:
if exist "%ProgramFiles%\Microsoft Office\root\Office16\EXCEL.EXE" echo Excel installed
if exist "%ProgramFiles%\Microsoft Office\root\Office16\OUTLOOK.EXE" echo Classic Outlook installed
exit /b
