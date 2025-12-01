import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
    try {
        const cookieStore = cookies();
        const supabase = createServerSupabaseClient(cookieStore);

        // 현재 사용자 확인
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

        // 모든 도전과제 조회
        const { data: allChallenges, error: challengesError } = await supabase
            .from('challenges')
            .select('*')
            .order('type', { ascending: true });

        if (challengesError) {
            console.error('Error fetching challenges:', challengesError);
            return NextResponse.json({ error: 'Failed to fetch challenges' }, { status: 500 });
        }

        // 사용자 도전과제 진행 상황 조회
        const { data: userChallenges, error: userChallengesError } = await supabase
            .from('user_challenges')
            .select('*')
            .eq('student_id', student.id);

        if (userChallengesError) {
            console.error('Error fetching user challenges:', userChallengesError);
            return NextResponse.json({ error: 'Failed to fetch user challenges' }, { status: 500 });
        }

        // 도전과제 목록에 진행 상황 추가
        const challengesWithProgress = allChallenges.map(challenge => {
            const userChallenge = userChallenges?.find(uc => uc.challenge_id === challenge.id);
            return {
                id: challenge.id,
                name: challenge.name,
                desc: challenge.description,
                progress: userChallenge?.progress || 0,
                max: challenge.max_progress,
                xp: challenge.xp_reward,
                type: challenge.type,
                completed: userChallenge?.completed || false
            };
        });

        return NextResponse.json({ challenges: challengesWithProgress });
    } catch (error) {
        console.error('Error in challenges API:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
