#!/bin/bash

echo "========================================"
echo "Stopping MazicAlign Development Servers"
echo "========================================"
echo ""

# 색상 정의
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# PID 파일에서 프로세스 종료
if [ -f .backend.pid ]; then
    BACKEND_PID=$(cat .backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        kill $BACKEND_PID
        echo -e "${GREEN}Backend server stopped (PID: $BACKEND_PID)${NC}"
    else
        echo -e "${RED}Backend server not running${NC}"
    fi
    rm .backend.pid
fi

if [ -f .frontend.pid ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        kill $FRONTEND_PID
        echo -e "${GREEN}Frontend server stopped (PID: $FRONTEND_PID)${NC}"
    else
        echo -e "${RED}Frontend server not running${NC}"
    fi
    rm .frontend.pid
fi

# 포트로 프로세스 찾아서 종료
echo ""
echo "Checking for processes on ports 5000 and 3000..."

# 포트 5000 (백엔드)
PORT_5000_PID=$(lsof -ti:5000 2>/dev/null)
if [ ! -z "$PORT_5000_PID" ]; then
    kill -9 $PORT_5000_PID 2>/dev/null
    echo -e "${GREEN}Killed process on port 5000 (PID: $PORT_5000_PID)${NC}"
fi

# 포트 3000 (프론트엔드)
PORT_3000_PID=$(lsof -ti:3000 2>/dev/null)
if [ ! -z "$PORT_3000_PID" ]; then
    kill -9 $PORT_3000_PID 2>/dev/null
    echo -e "${GREEN}Killed process on port 3000 (PID: $PORT_3000_PID)${NC}"
fi

# 로그 파일 정리 옵션
echo ""
read -p "Delete log files? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    rm -f backend.log frontend.log
    echo -e "${GREEN}Log files deleted${NC}"
fi

echo ""
echo "All servers stopped."
