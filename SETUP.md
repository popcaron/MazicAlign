# MazicAlign 설정 가이드

## 개요

이 문서는 MazicAlign 3D Viewer Platform의 설정 및 실행 방법을 안내합니다.

## 사전 요구사항

- Node.js 18 이상
- npm 또는 yarn
- Firebase 프로젝트 (Firestore, Storage, Authentication 활성화)

## 1. Firebase 프로젝트 설정

### Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. 새 프로젝트 생성 또는 기존 프로젝트 선택
3. 필요한 서비스 활성화:
   - **Authentication**: Email/Password 로그인 활성화
   - **Firestore Database**: 데이터베이스 생성 (테스트 모드로 시작)
   - **Storage**: 스토리지 버킷 생성

### Firebase 설정 정보 획득

#### 프론트엔드용 (Web SDK)

1. Firebase Console > 프로젝트 설정 > 일반
2. "내 앱" 섹션에서 웹 앱 추가
3. Firebase 설정 객체 복사

#### 백엔드용 (Admin SDK)

1. Firebase Console > 프로젝트 설정 > 서비스 계정
2. "새 비공개 키 생성" 클릭
3. JSON 파일 다운로드 (serviceAccountKey.json)

## 2. 프론트엔드 설정

### 환경 변수 설정

```bash
cd frontend
cp .env.example .env
```

`.env` 파일을 열고 Firebase 설정 정보 입력:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id

VITE_APP_ID=mazicalign-app
VITE_API_BASE_URL=http://localhost:5000
```

### 의존성 설치 및 실행

```bash
npm install
npm run dev
```

프론트엔드는 `http://localhost:3000`에서 실행됩니다.

## 3. 백엔드 설정

### 환경 변수 설정

```bash
cd backend
cp .env.example .env
```

`.env` 파일을 열고 설정 정보 입력:

```env
PORT=5000
NODE_ENV=development

# Firebase Admin SDK 정보 (serviceAccountKey.json에서 가져옴)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourPrivateKeyHere\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com

CORS_ORIGIN=http://localhost:3000
APP_ID=mazicalign-app
```

**참고**: `FIREBASE_PRIVATE_KEY`는 JSON 파일의 `private_key` 값을 사용하되, 줄바꿈을 `\n`으로 대체해야 합니다.

### 의존성 설치 및 실행

```bash
npm install
npm run dev
```

백엔드는 `http://localhost:5000`에서 실행됩니다.

## 4. Firestore 보안 규칙 설정

Firebase Console > Firestore Database > 규칙에서 다음 규칙 적용:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // artifacts 컬렉션
    match /artifacts/{appId}/public/data/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 5. Storage 보안 규칙 설정

Firebase Console > Storage > 규칙에서 다음 규칙 적용:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{appId}/projects/{projectId}/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 6. 빌드 및 배포

### 프론트엔드 빌드

```bash
cd frontend
npm run build
```

빌드된 파일은 `frontend/dist` 디렉토리에 생성됩니다.

### 백엔드 빌드

```bash
cd backend
npm run build
```

빌드된 파일은 `backend/dist` 디렉토리에 생성됩니다.

### 프로덕션 실행

```bash
# 백엔드
cd backend
npm start

# 프론트엔드는 정적 파일 서버로 배포 (예: Vercel, Netlify)
```

## 7. 개발 팁

### 코드 구조

- **Frontend**
  - `components/`: 재사용 가능한 UI 컴포넌트
  - `pages/`: 페이지 컴포넌트
  - `hooks/`: 커스텀 React 훅
  - `services/`: API 및 Firebase 서비스
  - `utils/`: 유틸리티 함수
  - `types/`: TypeScript 타입 정의

- **Backend**
  - `controllers/`: API 요청 핸들러
  - `services/`: 비즈니스 로직
  - `models/`: 데이터 모델
  - `routes/`: API 라우트 정의
  - `config/`: 설정 파일

### Path Alias 사용

TypeScript에서 절대 경로 import 사용 가능:

```typescript
// ✅ Good
import STLViewer from '@components/STLViewer';
import { useAuth } from '@hooks/useAuth';

// ❌ Bad
import STLViewer from '../../../components/STLViewer';
```

## 8. 문제 해결

### Firebase 연결 오류

- `.env` 파일의 Firebase 설정 정보가 정확한지 확인
- Firebase Console에서 해당 서비스가 활성화되어 있는지 확인

### CORS 에러

- 백엔드 `.env`의 `CORS_ORIGIN`이 프론트엔드 주소와 일치하는지 확인
- 프론트엔드 `.env`의 `VITE_API_BASE_URL`이 백엔드 주소와 일치하는지 확인

### 3D 모델이 표시되지 않음

- STL 파일이 올바른 형식인지 확인
- 브라우저 콘솔에서 에러 메시지 확인
- Storage 보안 규칙이 올바르게 설정되어 있는지 확인

## 다음 단계

1단계 구현이 완료되었습니다. 다음 단계에서는:

- 프로젝트 관리 고급 기능 (2단계)
- STL 조정 및 로깅 기능 (2단계)
- PDF/TXT 업로드 및 크롤링 (3단계)
- 수정된 STL 다운로드 (3단계)

을 구현할 예정입니다.
