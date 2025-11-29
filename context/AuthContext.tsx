"use client";

import { useState, useEffect, createContext, useContext } from 'react';
import { supabase, getCurrentUser, signIn, signOut, signUp, createUserProfile } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'teacher' | 'parent';
  avatar_url?: string;
  school_name?: string;
  grade?: string;
  subject?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string, profile?: any) => Promise<any>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  completeSignup: (profile: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 초기 세션 확인
    checkUser();

    // 안전장치: 1초 후에도 로딩 중이면 강제로 로딩 종료
    const timer = setTimeout(() => {
      setLoading((prev) => {
        if (prev) {
          console.warn('AuthContext: Loading timed out (1s), forcing loading=false');
          return false;
        }
        return prev;
      });
    }, 1000);

    // 인증 상태 변경 구독
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);

        if (session?.user) {
          setUser(session.user);
          await loadProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }

        setLoading(false);
      }
    );

    return () => {
      clearTimeout(timer);
      authListener?.subscription.unsubscribe();
    };
  }, []);

  async function checkUser() {
    console.log('AuthContext: checkUser started');
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      console.log('AuthContext: getSession result', { hasSession: !!session, error });

      if (session?.user) {
        setUser(session.user);
        console.log('AuthContext: loading profile for', session.user.id);
        await loadProfile(session.user.id);
      } else {
        console.log('AuthContext: no session found');
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      console.log('AuthContext: checkUser finished, setting loading=false');
      setLoading(false);
    }
  }

  async function loadProfile(userId: string) {
    try {
      console.log('AuthContext: calling getCurrentUser for userId:', userId);
      const profile = await getCurrentUser();
      console.log('AuthContext: getCurrentUser result', profile);

      if (profile) {
        setProfile(profile);
      } else {
        console.warn('AuthContext: No profile found for user', userId);
        setProfile(null);
      }
    } catch (error) {
      console.error('AuthContext: Error loading profile:', error);
      setProfile(null);
    }
  }

  async function refreshProfile() {
    if (user) {
      await loadProfile(user.id);
    }
  }

  const handleSignIn = async (email: string, password: string) => {
    const { data, error } = await signIn(email, password);
    if (error) throw error;
    return data;
  };

  const handleSignUp = async (
    email: string,
    password: string,
    profileData: any
  ) => {
    const { data, error } = await signUp(email, password, profileData);
    if (error) throw error;
    return data;
  };

  const handleSignOut = async () => {
    try {
      console.log('AuthContext: Logout initiated');

      // 1. Supabase 로그아웃
      const { error } = await signOut();

      if (error) {
        console.error('AuthContext: Logout error, but continuing...', error);
      }

      // 2. 로컬 상태 초기화
      setUser(null);
      setProfile(null);

      console.log('AuthContext: State cleared, redirecting...');

      // 3. 강제 페이지 리다이렉션 (새로고침)
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    } catch (error) {
      console.error('AuthContext: Logout failed, forcing logout...', error);

      // 에러가 발생해도 강제 로그아웃
      setUser(null);
      setProfile(null);

      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  };

  const completeSignup = async (profileData: any) => {
    console.log('=== completeSignup CALLED ===');
    console.log('user:', user);
    console.log('profileData:', profileData);

    if (!user || !user.email) {
      console.error('completeSignup ERROR: User not logged in', { user });
      throw new Error('User not logged in');
    }

    console.log('Calling createUserProfile...');
    await createUserProfile(user.id, user.email, profileData);
    console.log('createUserProfile completed, calling refreshProfile...');
    await refreshProfile();
    console.log('=== completeSignup SUCCESS ===');
  };

  const value = {
    user,
    profile,
    loading,
    signIn: handleSignIn,
    signUp: handleSignUp,
    signOut: handleSignOut,
    refreshProfile,
    completeSignup
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// =============================================
// 보호된 라우트 HOC
// =============================================

export function withAuth(Component: React.ComponentType, allowedRoles?: string[]) {
  return function ProtectedRoute(props: any) {
    const { user, profile, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading && !user) {
        router.push('/login');
      }

      if (!loading && profile && allowedRoles) {
        if (!allowedRoles.includes(profile.role)) {
          router.push('/unauthorized');
        }
      }
    }, [user, profile, loading, router]);

    if (loading) {
      return <LoadingScreen />;
    }

    if (!user || !profile) {
      return null;
    }

    if (allowedRoles && !allowedRoles.includes(profile.role)) {
      return null;
    }

    return <Component {...props} user={user} profile={profile} />;
  };
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">로딩 중...</p>
      </div>
    </div>
  );
}

// Next.js useRouter (실제 사용 시 import)
function useRouter() {
  // Next.js에서는: import { useRouter } from 'next/navigation';
  return {
    push: (path: string) => console.log('Navigate to:', path)
  };
}