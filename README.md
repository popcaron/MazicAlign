# MazicAlign

투명교정장치 클라우드 기반 3D 데이터 관리 및 조정 플랫폼

## 프로젝트 개요

교정 전문의 및 기공소 고객이 3D STL 데이터 기반의 교정 프로젝트를 생성/관리하고, 실시간으로 조정 및 변경 내역을 공유하며, 최종 수정된 데이터를 안전하게 다운로드할 수 있는 클라우드 기반 웹 플랫폼입니다.

## 기술 스택

### Frontend
- React 18 + TypeScript
- Vite (빌드 툴)
- Babylon.js (3D WebGL 렌더링)
- Tailwind CSS (스타일링)
- Firebase SDK (인증 및 데이터베이스)

### Backend
- Node.js + Express
- TypeScript
- Firebase Admin SDK
- Cloud Storage (파일 저장)

## 프로젝트 구조

```
MazicAlign/
├── frontend/                    # React 프론트엔드
│   ├── src/
│   │   ├── components/         # 재사용 가능한 UI 컴포넌트
│   │   ├── pages/              # 페이지 컴포넌트
│   │   ├── hooks/              # 커스텀 훅
│   │   ├── services/           # API 호출, Firebase 연동
│   │   ├── utils/              # 유틸리티 함수
│   │   ├── types/              # TypeScript 타입 정의
│   │   ├── config/             # 설정 파일
│   │   └── assets/             # 정적 파일
│   └── public/
├── backend/                     # Node.js 백엔드
│   ├── src/
│   │   ├── controllers/        # 라우트 핸들러
│   │   ├── services/           # 비즈니스 로직
│   │   ├── models/             # 데이터 모델
│   │   ├── middlewares/        # 미들웨어
│   │   ├── routes/             # 라우트 정의
│   │   ├── utils/              # 유틸리티 함수
│   │   └── config/             # 설정 파일
└── README.md
```

## 주요 기능

1. **3D STL 뷰어** - Babylon.js 기반 실시간 3D 모델 뷰어
2. **프로젝트 관리** - 프로젝트 생성/수정/삭제 및 다중 STL 파일 관리
3. **권한 관리** - 마스터/고객 계정 분리 및 프로젝트 코드 기반 접근 제어
4. **실시간 동기화** - Firestore 기반 실시간 데이터 동기화
5. **변경 이력 로깅** - STL 조정 내역 자동 기록 및 히스토리 관리
6. **파일 다운로드** - 수정된 STL 파일 서버 측 재생성 및 다운로드
7. **문서 연동** - PDF/TXT 업로드 및 메타데이터 자동 추출

## 빠른 시작 (Quick Start)

### 1. 의존성 설치 (최초 1회)

**Windows (CMD/명령 프롬프트):**
```cmd
install.bat
```

**Windows (PowerShell):**
```powershell
.\install.ps1
```

**Linux/Mac/WSL:**
```bash
chmod +x install.sh
./install.sh
```

### 2. 서버 실행

**Windows (CMD/명령 프롬프트):**
```cmd
start-dev.bat
```

**Windows (PowerShell):**
```powershell
.\start-dev.ps1
```

**Linux/Mac/WSL:**
```bash
./start-dev.sh
```

실행 스크립트는 다음을 자동으로 수행합니다:
1. Node.js 및 npm 설치 확인
2. 의존성 자동 설치 (필요한 경우)
3. 백엔드 서버 시작 (포트 5000)
4. 프론트엔드 서버 시작 (포트 3000)
5. 브라우저로 http://localhost:3000 자동 열기

### 수동 실행

**백엔드:**
```bash
cd backend
npm run dev
```

**프론트엔드:**
```bash
cd frontend
npm run dev
```

### 서버 종료

**Windows (CMD/명령 프롬프트):**
```cmd
stop-dev.bat
```

**Windows (PowerShell):**
```powershell
.\stop-dev.ps1
```

**Linux/Mac/WSL:**
```bash
./stop-dev.sh
```

또는 실행 창에서 `Ctrl+C`를 누르세요.

## 접속 주소

- **프론트엔드**: http://localhost:3000
- **백엔드 API**: http://localhost:5000
- **헬스 체크**: http://localhost:5000/health

## 문제 해결

### PowerShell에서 ".bat 파일이 인식되지 않습니다" 오류

**원인**: PowerShell은 현재 디렉토리의 실행 파일을 자동으로 인식하지 않으며, `.bat` 파일 대신 `.ps1` 파일을 사용해야 합니다.

**해결방법**:
1. PowerShell 전용 스크립트 사용:
   ```powershell
   .\install.ps1
   .\start-dev.ps1
   .\stop-dev.ps1
   ```
2. 또는 명령 프롬프트(CMD)에서 `.bat` 파일 사용:
   ```cmd
   install.bat
   start-dev.bat
   stop-dev.bat
   ```

### "내부 또는 외부 명령어로 인식되지 않습니다" 오류

**원인**: Node.js가 설치되지 않았거나 PATH에 등록되지 않음

**해결방법**:
1. Node.js 설치: https://nodejs.org/ (LTS 버전 권장)
2. 설치 후 터미널/명령 프롬프트 재시작
3. 확인: `node --version` 및 `npm --version` 실행

### 의존성 설치 오류

**해결방법**:
```cmd
# Windows (CMD)
install.bat

# Windows (PowerShell)
.\install.ps1

# Linux/Mac
./install.sh
```

### 포트 충돌 오류

**원인**: 이미 5000번 또는 3000번 포트를 사용 중

**해결방법**:
```cmd
# Windows (CMD)
stop-dev.bat

# Windows (PowerShell)
.\stop-dev.ps1

# Linux/Mac
./stop-dev.sh
```

### 브라우저가 자동으로 열리지 않음

**해결방법**: 수동으로 브라우저에서 http://localhost:3000 접속

## 개발 단계

- [x] 1단계: 프로젝트 구조 설계 및 생성
- [x] 1단계: 인프라 및 핵심 뷰어 구축
- [x] 2단계: 프로젝트 관리 및 데이터 로깅
- [ ] 3단계: 고급 기능 및 서버 통합
- [ ] 4단계: 테스트 및 안정화