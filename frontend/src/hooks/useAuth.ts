import { useState, useEffect } from 'react';
import {
  register as registerService,
  login as loginService,
  logout as logoutService,
  onAuthStateChange,
} from '@services/auth.service';
import type { User, LoginRequest, RegisterRequest, AuthState } from '@types/auth.types';

/**
 * 인증 상태 관리 커스텀 훅
 */
export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // 인증 상태 변경 리스너 설정
    const unsubscribe = onAuthStateChange((user) => {
      setAuthState({
        user,
        loading: false,
        error: null,
      });
    });

    return () => unsubscribe();
  }, []);

  /**
   * 회원가입
   */
  const register = async (data: RegisterRequest): Promise<User | null> => {
    setAuthState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const user = await registerService(data);
      setAuthState({ user, loading: false, error: null });
      return user;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      setAuthState((prev) => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  };

  /**
   * 로그인
   */
  const login = async (data: LoginRequest): Promise<User | null> => {
    setAuthState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const user = await loginService(data);
      setAuthState({ user, loading: false, error: null });
      return user;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      setAuthState((prev) => ({ ...prev, loading: false, error: errorMessage }));
      return null;
    }
  };

  /**
   * 로그아웃
   */
  const logout = async (): Promise<void> => {
    try {
      await logoutService();
      setAuthState({ user: null, loading: false, error: null });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Logout failed';
      setAuthState((prev) => ({ ...prev, error: errorMessage }));
    }
  };

  return {
    user: authState.user,
    loading: authState.loading,
    error: authState.error,
    register,
    login,
    logout,
    isAuthenticated: !!authState.user,
  };
};
