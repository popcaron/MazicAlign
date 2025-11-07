@echo off
setlocal enabledelayedexpansion

echo ========================================
echo MazicAlign Development Server Launcher
echo ========================================
echo.

REM 스크립트가 있는 디렉토리로 이동
cd /d "%~dp0"

REM 필수 확인
echo Checking requirements...

REM Node.js 설치 확인
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM npm 설치 확인
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed or not in PATH
    pause
    exit /b 1
)

echo Node.js and npm are installed.
echo.

REM 백엔드 node_modules 확인
if not exist "backend\node_modules\" (
    echo [WARNING] Backend dependencies not installed
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
    echo.
)

REM 프론트엔드 node_modules 확인
if not exist "frontend\node_modules\" (
    echo [WARNING] Frontend dependencies not installed
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
    echo.
)

REM 백엔드 서버 실행
echo [1/3] Starting Backend Server...
start "MazicAlign Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

REM 잠시 대기 (백엔드 시작 대기)
timeout /t 5 /nobreak >nul

REM 프론트엔드 서버 실행
echo [2/3] Starting Frontend Server...
start "MazicAlign Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

REM 잠시 대기 (프론트엔드 시작 대기)
echo [3/3] Waiting for servers to start...
timeout /t 10 /nobreak >nul

REM 크롬으로 URL 열기
echo Opening Browser...
start http://localhost:3000

echo.
echo ========================================
echo Servers are running!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo To stop servers, close the terminal windows
echo or run stop-dev.bat
echo.
pause
