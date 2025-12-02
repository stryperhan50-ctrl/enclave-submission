import { createClient } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const sessionId = searchParams.get('sessionId');

        if (!sessionId) {
            return NextResponse.json(
                { error: 'Session ID is required' },
                { status: 400 }
            );
        }

        const supabase = createClient();

        // 1. 세션 존재 여부 및 소유권 확인 (RLS가 처리하지만 명시적 체크)
        const { data: session, error: sessionError } = await supabase
            .from('learning_sessions')
            .select('id, mode')
            .eq('id', sessionId)
            .single();

        if (sessionError || !session) {
            return NextResponse.json(
                { error: 'Session not found or access denied' },
                { status: 404 }
            );
        }

        // 2. 메시지 조회
        const { data: messages, error: messagesError } = await supabase
            .from('session_messages')
            .select('id, role, content, created_at')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: true });

        if (messagesError) {
            console.error('Error fetching messages:', messagesError);
            return NextResponse.json(
                { error: 'Failed to fetch messages' },
                { status: 500 }
            );
        }

        // 3. 프론트엔드 형식으로 변환
        const formattedMessages = messages.map((msg) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.created_at).getTime(), // ISO string -> timestamp number
        }));

        return NextResponse.json({
            messages: formattedMessages,
            mode: session.mode
        });

    } catch (error) {
        console.error('Unexpected error in history API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
