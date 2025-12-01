// =============================================
// Supabase 서버 클라이언트 (API 라우트 전용)
// =============================================

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { type ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies';

// 환경 변수
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * API 라우트 및 서버 컴포넌트용 Supabase 클라이언트 생성
 * 쿠키 기반 세션을 처리하여 사용자 인증 상태를 유지합니다.
 * 
 * @param cookieStore Next.js의 cookies()에서 반환된 ReadonlyRequestCookies 객체
 * @returns Supabase 서버 클라이언트 인스턴스
 */
export function createServerSupabaseClient(cookieStore: ReadonlyRequestCookies) {
    return createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
                set(name: string, value: string, options: CookieOptions) {
                    try {
                        cookieStore.set({ name, value, ...options });
                    } catch (error) {
                        // Server Component에서 set이 호출될 수 있지만 무시
                    }
                },
                remove(name: string, options: CookieOptions) {
                    try {
                        cookieStore.set({ name, value: '', ...options });
                    } catch (error) {
                        // Server Component에서 remove가 호출될 수 있지만 무시
                    }
                },
            },
        }
    );
}
