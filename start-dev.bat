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
    echo.
    pause
    exit /b 1
)

REM npm 설치 확인
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed or not in PATH
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
echo [OK] Node.js %NODE_VER%
echo [OK] npm %NPM_VER%
echo.

REM 환경 변수 파일 확인
if not exist "backend\.env" (
    echo [ERROR] backend\.env file not found
    echo Please create backend\.env file with Firebase credentials
    echo See SETUP.md for instructions
    echo.
    pause
    exit /b 1
)

if not exist "frontend\.env" (
    echo [ERROR] frontend\.env file not found
    echo Please create frontend\.env file with Firebase configuration
    echo See SETUP.md for instructions
    echo.
    pause
    exit /b 1
)

echo [OK] Environment files found
echo.

REM 백엔드 node_modules 확인
if not exist "backend\node_modules\" (
    echo [WARNING] Backend dependencies not installed
    echo Installing backend dependencies...
    cd backend
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Backend installation failed
        cd ..
        pause
        exit /b 1
    )
    cd ..
    echo.
)

REM 프론트엔드 node_modules 확인
if not exist "frontend\node_modules\" (
    echo [WARNING] Frontend dependencies not installed
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Frontend installation failed
        cd ..
        pause
        exit /b 1
    )
    cd ..
    echo.
)

echo [OK] All dependencies installed
echo.

REM 디렉토리 경로 설정
set "BACKEND_DIR=%~dp0backend"
set "FRONTEND_DIR=%~dp0frontend"

REM 백엔드 서버 실행
echo [1/3] Starting Backend Server (port 5000)...
start "MazicAlign Backend" cmd /k "cd /d "%BACKEND_DIR%" && npm run dev"

REM 백엔드 시작 대기
echo       Waiting for backend to start...
timeout /t 8 /nobreak >nul

REM 프론트엔드 서버 실행
echo [2/3] Starting Frontend Server (port 3000)...
start "MazicAlign Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

REM 프론트엔드 시작 대기
echo [3/3] Waiting for frontend to start...
timeout /t 12 /nobreak >nul

REM 브라우저로 URL 열기
echo.
echo Opening browser...
start http://localhost:3000

echo.
echo ========================================
echo Servers should be running now!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Check the opened terminal windows for any errors.
echo.
echo If you see "ERR_CONNECTION_REFUSED" in browser:
echo   1. Check the Backend and Frontend terminal windows
echo   2. Look for error messages (red text)
echo   3. Make sure ports 5000 and 3000 are not in use
echo.
echo To stop servers:
echo   - Close the "MazicAlign Backend" and "MazicAlign Frontend" windows
echo   - OR run: stop-dev.bat
echo.
pause
