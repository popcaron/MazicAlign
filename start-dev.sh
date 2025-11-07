#!/bin/bash

echo "========================================"
echo "MazicAlign Development Server Launcher"
echo "========================================"
echo ""

# 색상 정의
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 백엔드 서버 실행
echo -e "${BLUE}[1/3] Starting Backend Server...${NC}"
cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

echo -e "${GREEN}Backend server started (PID: $BACKEND_PID)${NC}"
sleep 3

# 프론트엔드 서버 실행
echo -e "${BLUE}[2/3] Starting Frontend Server...${NC}"
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo -e "${GREEN}Frontend server started (PID: $FRONTEND_PID)${NC}"

# 서버 시작 대기
echo -e "${BLUE}[3/3] Waiting for servers to start...${NC}"
sleep 8

# 브라우저로 URL 열기
echo -e "${BLUE}Opening Browser...${NC}"

# OS에 따라 다른 명령어 사용
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux (WSL 포함)
    if grep -qi microsoft /proc/version; then
        # WSL
        cmd.exe /c start chrome http://localhost:3000 2>/dev/null || \
        cmd.exe /c start http://localhost:3000 2>/dev/null || \
        echo -e "${YELLOW}Could not open browser automatically. Please open: http://localhost:3000${NC}"
    else
        # Native Linux
        xdg-open http://localhost:3000 2>/dev/null || \
        sensible-browser http://localhost:3000 2>/dev/null || \
        echo -e "${YELLOW}Could not open browser automatically. Please open: http://localhost:3000${NC}"
    fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open -a "Google Chrome" http://localhost:3000 2>/dev/null || \
    open http://localhost:3000 2>/dev/null || \
    echo -e "${YELLOW}Could not open browser automatically. Please open: http://localhost:3000${NC}"
fi

echo ""
echo "========================================"
echo -e "${GREEN}Servers are running!${NC}"
echo -e "Backend:  ${BLUE}http://localhost:5000${NC}"
echo -e "Frontend: ${BLUE}http://localhost:3000${NC}"
echo "========================================"
echo ""
echo "Backend PID:  $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Logs:"
echo "  Backend:  backend.log"
echo "  Frontend: frontend.log"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all servers${NC}"

# PID 파일 저장
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

# 종료 트랩 설정
cleanup() {
    echo ""
    echo "Stopping servers..."

    if [ -f .backend.pid ]; then
        BACKEND_PID=$(cat .backend.pid)
        kill $BACKEND_PID 2>/dev/null
        echo "Backend server stopped"
        rm .backend.pid
    fi

    if [ -f .frontend.pid ]; then
        FRONTEND_PID=$(cat .frontend.pid)
        kill $FRONTEND_PID 2>/dev/null
        echo "Frontend server stopped"
        rm .frontend.pid
    fi

    echo "All servers stopped."
    exit 0
}

trap cleanup INT TERM

# 무한 대기 (Ctrl+C로 종료될 때까지)
while true; do
    sleep 1
done
