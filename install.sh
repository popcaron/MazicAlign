#!/bin/bash

echo "========================================"
echo "MazicAlign Dependency Installer"
echo "========================================"
echo ""

# 색상 정의
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 스크립트 디렉토리로 이동
cd "$(dirname "$0")"

# Node.js 확인
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}[ERROR] Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${RED}[ERROR] npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}Node.js version: $(node --version)${NC}"
echo -e "${GREEN}npm version: $(npm --version)${NC}"
echo ""

# 백엔드 의존성 설치
echo "========================================"
echo -e "${BLUE}Installing Backend Dependencies...${NC}"
echo "========================================"
cd backend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Backend installation failed${NC}"
    exit 1
fi
cd ..
echo ""

# 프론트엔드 의존성 설치
echo "========================================"
echo -e "${BLUE}Installing Frontend Dependencies...${NC}"
echo "========================================"
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Frontend installation failed${NC}"
    exit 1
fi
cd ..
echo ""

echo "========================================"
echo -e "${GREEN}Installation Complete!${NC}"
echo "========================================"
echo ""
echo "You can now run: ./start-dev.sh"
echo ""
