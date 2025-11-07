import dotenv from 'dotenv';

dotenv.config();

/**
 * 서버 설정 상수
 */
export const SERVER_CONFIG = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  APP_ID: process.env.APP_ID || 'mazicalign-app',
} as const;

/**
 * Firebase 경로 설정
 */
export const FIREBASE_PATHS = {
  PROJECTS: (appId: string) => `artifacts/${appId}/public/data/projects`,
  STL_FILES: (appId: string) => `artifacts/${appId}/public/data/stlFiles`,
  ADJUSTMENT_LOGS: (appId: string) => `artifacts/${appId}/public/data/adjustmentLogs`,
  USERS: (appId: string) => `artifacts/${appId}/public/data/users`,
} as const;

/**
 * Storage 경로 설정
 */
export const STORAGE_PATHS = {
  STL_FILES: (appId: string, projectId: string) =>
    `${appId}/projects/${projectId}/stl`,
  DOCUMENTS: (appId: string, projectId: string) =>
    `${appId}/projects/${projectId}/documents`,
  PROCESSED_STL: (appId: string, projectId: string) =>
    `${appId}/projects/${projectId}/processed`,
} as const;
