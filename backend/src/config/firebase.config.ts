import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Firebase Admin SDK 초기화 설정
 * Firestore, Storage, Auth 접근을 위한 관리자 권한 설정
 */
export const initializeFirebase = () => {
  if (!admin.apps.length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  }

  return admin;
};

/**
 * Firestore 인스턴스 반환
 */
export const getFirestore = () => {
  return admin.firestore();
};

/**
 * Storage 인스턴스 반환
 */
export const getStorage = () => {
  return admin.storage();
};

/**
 * Auth 인스턴스 반환
 */
export const getAuth = () => {
  return admin.auth();
};
