@echo off
echo ========================================
echo MazicAlign Development Server Launcher
echo ========================================
echo.

REM 백엔드 서버 실행
echo [1/3] Starting Backend Server...
start "MazicAlign Backend" cmd /k "cd backend && npm run dev"

REM 잠시 대기 (백엔드 시작 대기)
timeout /t 3 /nobreak >nul

REM 프론트엔드 서버 실행
echo [2/3] Starting Frontend Server...
start "MazicAlign Frontend" cmd /k "cd frontend && npm run dev"

REM 잠시 대기 (프론트엔드 시작 대기)
echo [3/3] Waiting for servers to start...
timeout /t 8 /nobreak >nul

REM 크롬으로 URL 열기
echo Opening Chrome Browser...
start chrome http://localhost:3000

echo.
echo ========================================
echo Servers are running!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to stop all servers...
pause >nul

REM 서버 종료
echo.
echo Stopping servers...
taskkill /FI "WindowTitle eq MazicAlign Backend*" /T /F >nul 2>&1
taskkill /FI "WindowTitle eq MazicAlign Frontend*" /T /F >nul 2>&1

echo Servers stopped.
pause
