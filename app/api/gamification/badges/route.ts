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

        // 모든 뱃지 조회
        const { data: allBadges, error: badgesError } = await supabase
            .from('badges')
            .select('*')
            .order('rarity', { ascending: true });

        if (badgesError) {
            console.error('Error fetching badges:', badgesError);
            return NextResponse.json({ error: 'Failed to fetch badges' }, { status: 500 });
        }

        // 사용자가 획득한 뱃지 조회
        const { data: userBadges, error: userBadgesError } = await supabase
            .from('user_badges')
            .select('badge_id, unlocked_at')
            .eq('student_id', student.id);

        if (userBadgesError) {
            console.error('Error fetching user badges:', userBadgesError);
            return NextResponse.json({ error: 'Failed to fetch user badges' }, { status: 500 });
        }

        // 뱃지 목록에 획득 여부 추가
        const badgesWithStatus = allBadges.map(badge => ({
            ...badge,
            unlocked: userBadges?.some(ub => ub.badge_id === badge.id) || false,
            unlocked_at: userBadges?.find(ub => ub.badge_id === badge.id)?.unlocked_at || null
        }));

        return NextResponse.json({ badges: badgesWithStatus });
    } catch (error) {
        console.error('Error in badges API:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
