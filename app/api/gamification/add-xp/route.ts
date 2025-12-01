import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { cookies } from 'next/headers';

// 레벨 정의 (GamificationSystem과 동일)
const LEVELS = [
    { level: 1, name: '호기심 많은 새싹', xp: 0 },
    { level: 2, name: '질문하는 학생', xp: 100 },
    { level: 3, name: '탐구하는 학자', xp: 300 },
    { level: 4, name: '사색하는 철학자', xp: 600 },
    { level: 5, name: '지혜로운 현자', xp: 1000 },
    { level: 6, name: '엔클레이브의 제자', xp: 1500 },
    { level: 7, name: '진리를 찾는 자', xp: 2200 },
    { level: 8, name: '깨달은 스승', xp: 3000 },
    { level: 9, name: '위대한 사상가', xp: 4000 },
    { level: 10, name: '전설의 엔클레이브', xp: 5500 }
];

function calculateLevel(totalXp: number): number {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
        if (totalXp >= LEVELS[i].xp) {
            return LEVELS[i].level;
        }
    }
    return 1;
}

export async function POST(request: NextRequest) {
    try {
        const cookieStore = cookies();
        const supabase = createServerSupabaseClient(cookieStore);

        // 현재 사용자 확인
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { xp, reason } = body;

        if (!xp || typeof xp !== 'number') {
            return NextResponse.json({ error: 'Invalid XP amount' }, { status: 400 });
        }

        // 학생 ID 조회
        const { data: student, error: studentError } = await supabase
            .from('students')
            .select('id')
            .eq('user_id', user.id)
            .single();

        if (studentError || !student) {
            return NextResponse.json({ error: 'Student not found' }, { status: 404 });
        }

        // 현재 통계 조회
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

        // 경험치 추가
        const newTotalXp = stats.total_xp + xp;
        const newLevel = calculateLevel(newTotalXp);
        const leveledUp = newLevel > stats.current_level;

        // 현재 레벨의 시작 XP 계산
        const currentLevelData = LEVELS.find(l => l.level === newLevel);
        const newCurrentXp = currentLevelData ? newTotalXp - currentLevelData.xp : newTotalXp;

        // 연속 학습일 업데이트
        const today = new Date().toISOString().split('T')[0];
        const lastActivity = stats.last_activity_date;
        let newStreakDays = stats.streak_days;

        if (lastActivity) {
            const lastDate = new Date(lastActivity);
            const todayDate = new Date(today);
            const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                // 연속 학습
                newStreakDays += 1;
            } else if (diffDays > 1) {
                // 연속 끊김
                newStreakDays = 1;
            }
            // diffDays === 0이면 오늘 이미 활동함, 그대로 유지
        } else {
            newStreakDays = 1;
        }

        // 통계 업데이트
        const { data: updatedStats, error: updateError } = await supabase
            .from('gamification_stats')
            .update({
                current_xp: newCurrentXp,
                current_level: newLevel,
                total_xp: newTotalXp,
                streak_days: newStreakDays,
                last_activity_date: today,
                total_questions: reason === 'message' ? stats.total_questions + 1 : stats.total_questions
            })
            .eq('student_id', student.id)
            .select()
            .single();

        if (updateError) {
            console.error('Error updating stats:', updateError);
            return NextResponse.json({ error: 'Failed to update stats' }, { status: 500 });
        }

        // 뱃지 자동 해제 체크 (간단한 예시)
        await checkAndUnlockBadges(supabase, student.id, updatedStats);

        return NextResponse.json({
            stats: updatedStats,
            leveledUp,
            xpGained: xp,
            reason
        });
    } catch (error) {
        console.error('Error adding XP:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

async function checkAndUnlockBadges(supabase: any, studentId: string, stats: any) {
    // 첫 세션 뱃지
    if (stats.total_sessions >= 1) {
        await unlockBadge(supabase, studentId, 'first_session');
    }

    // 일주일 연속 뱃지
    if (stats.streak_days >= 7) {
        await unlockBadge(supabase, studentId, 'week_streak');
    }

    // 질문왕 뱃지
    if (stats.total_questions >= 100) {
        await unlockBadge(supabase, studentId, 'question_master');
    }
}

async function unlockBadge(supabase: any, studentId: string, badgeId: string) {
    const { error } = await supabase
        .from('user_badges')
        .insert({
            student_id: studentId,
            badge_id: badgeId
        })
        .select();

    if (error && error.code !== '23505') { // 23505 = unique violation (이미 획득한 뱃지)
        console.error('Error unlocking badge:', error);
    }
}
