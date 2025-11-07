import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  UserCredential,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, APP_ID } from '@config/firebase.config';
import type { User, UserRole, RegisterRequest, LoginRequest } from '@types/auth.types';

/**
 * 사용자 컬렉션 경로
 */
const getUsersCollection = () => {
  return collection(db, `artifacts/${APP_ID}/public/data/users`);
};

/**
 * Firebase User를 User 타입으로 변환
 */
const convertFirebaseUser = async (firebaseUser: FirebaseUser): Promise<User | null> => {
  const userDoc = await getDoc(doc(db, `artifacts/${APP_ID}/public/data/users`, firebaseUser.uid));

  if (!userDoc.exists()) {
    return null;
  }

  const data = userDoc.data();
  return {
    userId: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: data.displayName || firebaseUser.displayName || '',
    role: data.role || 'client',
    createdAt: data.createdAt?.toDate() || new Date(),
    lastLogin: data.lastLogin?.toDate(),
  };
};

/**
 * 회원가입
 */
export const register = async (data: RegisterRequest): Promise<User> => {
  // Firebase Auth에 사용자 생성
  const userCredential: UserCredential = await createUserWithEmailAndPassword(
    auth,
    data.email,
    data.password
  );

  const firebaseUser = userCredential.user;

  // Firestore에 사용자 정보 저장
  const userDocRef = doc(db, `artifacts/${APP_ID}/public/data/users`, firebaseUser.uid);
  const userData = {
    email: data.email,
    displayName: data.displayName,
    role: data.role,
    createdAt: Timestamp.now(),
    lastLogin: Timestamp.now(),
  };

  await setDoc(userDocRef, userData);

  return {
    userId: firebaseUser.uid,
    email: data.email,
    displayName: data.displayName,
    role: data.role,
    createdAt: userData.createdAt.toDate(),
    lastLogin: userData.lastLogin.toDate(),
  };
};

/**
 * 로그인
 */
export const login = async (data: LoginRequest): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
  const firebaseUser = userCredential.user;

  // 마지막 로그인 시간 업데이트
  const userDocRef = doc(db, `artifacts/${APP_ID}/public/data/users`, firebaseUser.uid);
  await updateDoc(userDocRef, {
    lastLogin: Timestamp.now(),
  });

  const user = await convertFirebaseUser(firebaseUser);
  if (!user) {
    throw new Error('User data not found');
  }

  return user;
};

/**
 * 로그아웃
 */
export const logout = async (): Promise<void> => {
  await signOut(auth);
};

/**
 * 현재 사용자 가져오기
 */
export const getCurrentUser = (): Promise<User | null> => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      unsubscribe();
      if (firebaseUser) {
        const user = await convertFirebaseUser(firebaseUser);
        resolve(user);
      } else {
        resolve(null);
      }
    });
  });
};

/**
 * 사용자 정보 조회
 */
export const getUserById = async (userId: string): Promise<User | null> => {
  const userDoc = await getDoc(doc(db, `artifacts/${APP_ID}/public/data/users`, userId));

  if (!userDoc.exists()) {
    return null;
  }

  const data = userDoc.data();
  return {
    userId: userDoc.id,
    email: data.email,
    displayName: data.displayName,
    role: data.role,
    createdAt: data.createdAt?.toDate(),
    lastLogin: data.lastLogin?.toDate(),
  };
};

/**
 * 인증 상태 변경 리스너
 */
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      const user = await convertFirebaseUser(firebaseUser);
      callback(user);
    } else {
      callback(null);
    }
  });
};
