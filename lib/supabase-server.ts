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

/**
 * 사용자 ID로 학생 정보를 조회하거나, 없으면 새로 생성합니다.
 * @param supabase Supabase 클라이언트
 * @param user 사용자 객체 (id, email, user_metadata 포함)
 * @returns 학생 객체
 */
export async function getOrCreateStudent(supabase: any, user: any) {
    // 1. 학생 ID 조회
    const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('user_id', user.id)
        .single();

    if (student && !studentError) {
        return student;
    }

    console.log('Student not found, creating new student record...');

    // 2. user_profiles 확인 및 생성
    const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (!profile) {
        await supabase.from('user_profiles').insert({
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student',
            role: 'student'
        });
    }

    // 3. students 생성
    const { data: newStudent, error: createStudentError } = await supabase
        .from('students')
        .insert({
            user_id: user.id,
            grade: 'Elementary',
            school_name: 'Enclave School'
        })
        .select()
        .single();

    if (createStudentError) {
        console.error('Failed to create student record:', createStudentError);
        throw new Error('Failed to create student record');
    }

    return newStudent;
}
