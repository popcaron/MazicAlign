import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, APP_ID } from '@config/firebase.config';
import type {
  STLFile,
  AdjustmentLog,
  AdjustmentType,
  DeltaValue,
} from '@types/stl.types';

/**
 * STL 파일 컬렉션 경로
 */
const getSTLFilesCollection = () => {
  return collection(db, `artifacts/${APP_ID}/public/data/stlFiles`);
};

/**
 * 조정 로그 컬렉션 경로
 */
const getAdjustmentLogsCollection = () => {
  return collection(db, `artifacts/${APP_ID}/public/data/adjustmentLogs`);
};

/**
 * STL 파일 업로드
 */
export const uploadSTLFile = async (
  projectId: string,
  file: File,
  userId: string
): Promise<STLFile> => {
  // Storage에 파일 업로드
  const storageRef = ref(storage, `${APP_ID}/projects/${projectId}/stl/${file.name}`);
  await uploadBytes(storageRef, file);
  const downloadUrl = await getDownloadURL(storageRef);

  // Firestore에 메타데이터 저장
  const stlFilesRef = getSTLFilesCollection();
  const newSTLFile = {
    projectId,
    originalUrl: downloadUrl,
    fileName: file.name,
    visibility: true,
    currentTransform: {
      translation: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
    },
    uploadedAt: Timestamp.now(),
    fileSize: file.size,
  };

  const docRef = await addDoc(stlFilesRef, newSTLFile);

  return {
    stlId: docRef.id,
    ...newSTLFile,
    uploadedAt: newSTLFile.uploadedAt.toDate(),
  };
};

/**
 * 프로젝트의 STL 파일 목록 조회
 */
export const getSTLFilesByProjectId = async (projectId: string): Promise<STLFile[]> => {
  const stlFilesRef = getSTLFilesCollection();
  const q = query(stlFilesRef, where('projectId', '==', projectId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      stlId: doc.id,
      projectId: data.projectId,
      originalUrl: data.originalUrl,
      fileName: data.fileName,
      visibility: data.visibility,
      currentTransform: data.currentTransform,
      uploadedAt: data.uploadedAt?.toDate(),
      fileSize: data.fileSize,
    };
  });
};

/**
 * STL 파일 가시성 토글
 */
export const toggleSTLVisibility = async (
  stlId: string,
  visibility: boolean
): Promise<void> => {
  const docRef = doc(db, `artifacts/${APP_ID}/public/data/stlFiles`, stlId);
  await updateDoc(docRef, { visibility });
};

/**
 * STL 파일 삭제
 */
export const deleteSTLFile = async (stlId: string): Promise<void> => {
  const docRef = doc(db, `artifacts/${APP_ID}/public/data/stlFiles`, stlId);
  await deleteDoc(docRef);
};

/**
 * STL 조정 로그 생성
 */
export const createAdjustmentLog = async (
  projectId: string,
  stlId: string,
  userId: string,
  adjustmentType: AdjustmentType,
  deltaValue: DeltaValue
): Promise<AdjustmentLog> => {
  const logsRef = getAdjustmentLogsCollection();
  const newLog = {
    projectId,
    stlId,
    userId,
    adjustmentType,
    deltaValue,
    timestamp: Timestamp.now(),
  };

  const docRef = await addDoc(logsRef, newLog);

  return {
    logId: docRef.id,
    ...newLog,
    timestamp: newLog.timestamp.toDate(),
  };
};

/**
 * STL 파일의 조정 로그 조회
 */
export const getAdjustmentLogsBySTLId = async (stlId: string): Promise<AdjustmentLog[]> => {
  const logsRef = getAdjustmentLogsCollection();
  const q = query(logsRef, where('stlId', '==', stlId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      logId: doc.id,
      projectId: data.projectId,
      stlId: data.stlId,
      userId: data.userId,
      timestamp: data.timestamp?.toDate(),
      adjustmentType: data.adjustmentType,
      deltaValue: data.deltaValue,
    };
  });
};

/**
 * STL 변환 업데이트 (Transform 업데이트)
 */
export const updateSTLTransform = async (
  stlId: string,
  transform: STLFile['currentTransform']
): Promise<void> => {
  const docRef = doc(db, `artifacts/${APP_ID}/public/data/stlFiles`, stlId);
  await updateDoc(docRef, { currentTransform: transform });
};
