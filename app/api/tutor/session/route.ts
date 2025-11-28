import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase only if keys are present
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = (supabaseUrl && supabaseKey)
    ? createClient(supabaseUrl, supabaseKey)
    : null;

// 세션 시작
export async function POST(req: NextRequest) {
    if (!supabase) {
        return NextResponse.json({ session: { id: 'mock-session-id' } });
    }

    try {
        const { learnerId, mode, topic } = await req.json();

        // TODO: learnerId(email)로부터 실제 student_id를 조회해야 함
        // 현재는 임시로 NULL 허용 (스키마 수정 필요 또는 student 조회 로직 추가)
        const { data, error } = await supabase
            .from('learning_sessions')
            .insert({
                student_id: null, // 임시: 나중에 user_profiles -> students 조회로 변경
                mode,
                topic,
                started_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) {
            console.error('Session creation error:', error);
            throw error;
        }

        return NextResponse.json({ session: data });
    } catch (error) {
        console.error('Session Start Error:', error);
        return NextResponse.json(
            { error: '세션 시작 실패' },
            { status: 500 }
        );
    }
}

// 세션 종료
export async function PUT(req: NextRequest) {
    if (!supabase) {
        return NextResponse.json({ success: true });
    }

    try {
        const { sessionId, messageCount } = await req.json();

        // 세션 시작 시간 가져오기
        const { data: session } = await supabase
            .from('learning_sessions')
            .select('started_at')
            .eq('id', sessionId)
            .single();

        if (session) {
            const duration = Math.floor(
                (Date.now() - new Date(session.started_at).getTime()) / 60000
            );

            const { error } = await supabase
                .from('learning_sessions')
                .update({
                    ended_at: new Date().toISOString(),
                    duration_minutes: duration,
                    message_count: messageCount
                })
                .eq('id', sessionId);

            if (error) throw error;
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Session End Error:', error);
        return NextResponse.json(
            { error: '세션 종료 실패' },
            { status: 500 }
        );
    }
}
// 세션 조회 (최신 활성 세션 및 메시지)
export async function GET(req: NextRequest) {
    if (!supabase) {
        return NextResponse.json({ session: null });
    }

    const { searchParams } = new URL(req.url);
    const learnerId = searchParams.get('learnerId');

    if (!learnerId) {
        return NextResponse.json({ error: 'learnerId is required' }, { status: 400 });
    }

    try {
        // 1. 가장 최근의 활성 세션 조회 (ended_at이 NULL인 것)
        // TODO: student_id로 조회해야 하지만 현재는 learnerId(email) 사용 불가하므로
        // 임시로 가장 최근 세션을 가져오되, 실제로는 user_profiles 테이블과 조인 필요
        // 여기서는 간단히 가장 최근 세션을 가져옵니다. (RLS가 적용되어 있다면 본인 것만 보임)

        const { data: session, error } = await supabase
            .from('learning_sessions')
            .select(`
                *,
                session_messages (
                    id,
                    role,
                    content,
                    created_at,
                    vectors
                )
            `)
            .is('ended_at', null)
            .order('started_at', { ascending: false })
            .limit(1)
            .single();

        if (error) {
            if (error.code === 'PGRST116') { // 결과 없음
                return NextResponse.json({ session: null });
            }
            throw error;
        }

        return NextResponse.json({ session });
    } catch (error) {
        console.error('Session Fetch Error:', error);
        return NextResponse.json(
            { error: '세션 조회 실패' },
            { status: 500 }
        );
    }
}
