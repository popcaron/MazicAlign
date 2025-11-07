import express from 'express';
import cors from 'cors';
import { initializeFirebase } from '@config/firebase.config.js';
import { SERVER_CONFIG } from '@config/server.config.js';
import projectRoutes from '@routes/project.routes.js';

// Firebase 초기화
initializeFirebase();

const app = express();

// 미들웨어 설정
app.use(cors({
  origin: SERVER_CONFIG.CORS_ORIGIN,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 헬스 체크 엔드포인트
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: SERVER_CONFIG.NODE_ENV,
  });
});

// API 라우트
app.use('/api/projects', projectRoutes);

// 에러 핸들링 미들웨어
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

// 서버 시작
const PORT = SERVER_CONFIG.PORT;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${SERVER_CONFIG.NODE_ENV}`);
  console.log(`✅ CORS Origin: ${SERVER_CONFIG.CORS_ORIGIN}`);
});

export default app;
