import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, getOrCreateStudent } from '@/lib/supabase-server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
    try {
        const cookieStore = cookies();
        const supabase = createServerSupabaseClient(cookieStore);

        // 디버깅: 쿠키 확인
        console.log('=== Gamification Stats API Debug ===');
        console.log('Cookies:', cookieStore.getAll().map(c => ({ name: c.name, value: c.value.substring(0, 20) + '...' })));

        // 현재 사용자 확인
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        console.log('Auth User:', user ? { id: user.id, email: user.email } : null);
        console.log('Auth Error:', authError);

        if (authError || !user) {
            console.error('Unauthorized: No user found');
            return NextResponse.json({ error: 'Unauthorized', details: authError?.message }, { status: 401 });
        }

        // 학생 ID 조회 (없으면 자동 생성)
        const student = await getOrCreateStudent(supabase, user);

        // 게임화 통계 조회 (없으면 생성)
        let { data: stats, error: statsError } = await supabase
            .from('gamification_stats')
            .select('*')
            .eq('student_id', student.id)
            .single();

        if (statsError && statsError.code === 'PGRST116') {
            // 통계가 없으면 새로 생성
            const { data: newStats, error: createError } = await supabase
                .from('gamification_stats')
                .insert({
                    student_id: student.id,
                    current_xp: 0,
                    current_level: 1,
                    total_xp: 0,
                    streak_days: 0,
                    total_sessions: 0,
                    total_questions: 0,
                    achievements_count: 0,
                    last_activity_date: new Date().toISOString().split('T')[0]
                })
                .select()
                .single();

            if (createError) {
                console.error('Error creating stats:', createError);
                return NextResponse.json({ error: 'Failed to create stats' }, { status: 500 });
            }

            stats = newStats;
        } else if (statsError) {
            console.error('Error fetching stats:', statsError);
            return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
        }

        return NextResponse.json({ stats });
    } catch (error) {
        console.error('Error in gamification stats:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
