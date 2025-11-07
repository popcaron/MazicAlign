import { getFirestore } from '@config/firebase.config.js';
import { FIREBASE_PATHS, SERVER_CONFIG } from '@config/server.config.js';
import type {
  Project,
  CreateProjectData,
  UpdateProjectData,
} from '@models/project.model.js';

const appId = SERVER_CONFIG.APP_ID;

/**
 * 프로젝트 코드 생성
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
 * 프로젝트 생성
 */
export const createProject = async (data: CreateProjectData): Promise<Project> => {
  const db = getFirestore();
  const projectsRef = db.collection(FIREBASE_PATHS.PROJECTS(appId));
  const projectCode = generateProjectCode();

  const newProject = {
    ownerId: data.ownerId,
    projectCode,
    projectName: data.projectName,
    patientInfo: data.patientInfo || {},
    createdAt: new Date(),
    lastModified: new Date(),
  };

  const docRef = await projectsRef.add(newProject);

  return {
    projectId: docRef.id,
    ...newProject,
  };
};

/**
 * 프로젝트 조회
 */
export const getProjectById = async (projectId: string): Promise<Project | null> => {
  const db = getFirestore();
  const docRef = db.collection(FIREBASE_PATHS.PROJECTS(appId)).doc(projectId);
  const doc = await docRef.get();

  if (!doc.exists) {
    return null;
  }

  const data = doc.data()!;
  return {
    projectId: doc.id,
    ownerId: data.ownerId,
    projectCode: data.projectCode,
    projectName: data.projectName,
    patientInfo: data.patientInfo,
    createdAt: data.createdAt.toDate(),
    lastModified: data.lastModified.toDate(),
  };
};

/**
 * 사용자의 프로젝트 목록 조회
 */
export const getProjectsByOwnerId = async (ownerId: string): Promise<Project[]> => {
  const db = getFirestore();
  const projectsRef = db.collection(FIREBASE_PATHS.PROJECTS(appId));
  const snapshot = await projectsRef.where('ownerId', '==', ownerId).get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      projectId: doc.id,
      ownerId: data.ownerId,
      projectCode: data.projectCode,
      projectName: data.projectName,
      patientInfo: data.patientInfo,
      createdAt: data.createdAt.toDate(),
      lastModified: data.lastModified.toDate(),
    };
  });
};

/**
 * 프로젝트 업데이트
 */
export const updateProject = async (
  projectId: string,
  data: UpdateProjectData
): Promise<void> => {
  const db = getFirestore();
  const docRef = db.collection(FIREBASE_PATHS.PROJECTS(appId)).doc(projectId);

  await docRef.update({
    ...data,
    lastModified: new Date(),
  });
};

/**
 * 프로젝트 삭제
 */
export const deleteProject = async (projectId: string): Promise<void> => {
  const db = getFirestore();
  const docRef = db.collection(FIREBASE_PATHS.PROJECTS(appId)).doc(projectId);
  await docRef.delete();
};
