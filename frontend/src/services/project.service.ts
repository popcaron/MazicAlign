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
import { db, APP_ID } from '@config/firebase.config';
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '@types/project.types';

/**
 * 프로젝트 컬렉션 경로
 */
const getProjectsCollection = () => {
  return collection(db, `artifacts/${APP_ID}/public/data/projects`);
};

/**
 * 프로젝트 코드 생성 (8자리 랜덤 코드)
 */
const generateProjectCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Firestore 타임스탬프를 Date로 변환
 */
const convertTimestampToDate = (timestamp: unknown): Date => {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return new Date();
};

/**
 * 프로젝트 생성
 */
export const createProject = async (
  ownerId: string,
  data: CreateProjectRequest
): Promise<Project> => {
  const projectsRef = getProjectsCollection();
  const projectCode = generateProjectCode();

  const newProject = {
    ownerId,
    projectCode,
    projectName: data.projectName,
    patientInfo: data.patientInfo || {},
    createdAt: Timestamp.now(),
    lastModified: Timestamp.now(),
  };

  const docRef = await addDoc(projectsRef, newProject);

  return {
    projectId: docRef.id,
    ...newProject,
    createdAt: convertTimestampToDate(newProject.createdAt),
    lastModified: convertTimestampToDate(newProject.lastModified),
  };
};

/**
 * 프로젝트 조회 (ID로)
 */
export const getProjectById = async (projectId: string): Promise<Project | null> => {
  const docRef = doc(db, `artifacts/${APP_ID}/public/data/projects`, projectId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    projectId: docSnap.id,
    ownerId: data.ownerId,
    projectCode: data.projectCode,
    projectName: data.projectName,
    patientInfo: data.patientInfo || {},
    createdAt: convertTimestampToDate(data.createdAt),
    lastModified: convertTimestampToDate(data.lastModified),
  };
};

/**
 * 사용자의 프로젝트 목록 조회
 */
export const getProjectsByOwnerId = async (ownerId: string): Promise<Project[]> => {
  const projectsRef = getProjectsCollection();
  const q = query(projectsRef, where('ownerId', '==', ownerId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      projectId: doc.id,
      ownerId: data.ownerId,
      projectCode: data.projectCode,
      projectName: data.projectName,
      patientInfo: data.patientInfo || {},
      createdAt: convertTimestampToDate(data.createdAt),
      lastModified: convertTimestampToDate(data.lastModified),
    };
  });
};

/**
 * 프로젝트 코드로 프로젝트 조회
 */
export const getProjectByCode = async (projectCode: string): Promise<Project | null> => {
  const projectsRef = getProjectsCollection();
  const q = query(projectsRef, where('projectCode', '==', projectCode));
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    return null;
  }

  const doc = querySnapshot.docs[0];
  const data = doc.data();

  return {
    projectId: doc.id,
    ownerId: data.ownerId,
    projectCode: data.projectCode,
    projectName: data.projectName,
    patientInfo: data.patientInfo || {},
    createdAt: convertTimestampToDate(data.createdAt),
    lastModified: convertTimestampToDate(data.lastModified),
  };
};

/**
 * 프로젝트 업데이트
 */
export const updateProject = async (
  projectId: string,
  data: UpdateProjectRequest
): Promise<void> => {
  const docRef = doc(db, `artifacts/${APP_ID}/public/data/projects`, projectId);

  await updateDoc(docRef, {
    ...data,
    lastModified: Timestamp.now(),
  });
};

/**
 * 프로젝트 삭제
 */
export const deleteProject = async (projectId: string): Promise<void> => {
  const docRef = doc(db, `artifacts/${APP_ID}/public/data/projects`, projectId);
  await deleteDoc(docRef);
};
