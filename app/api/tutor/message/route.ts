import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase only if keys are present
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = (supabaseUrl && supabaseKey)
    ? createClient(supabaseUrl, supabaseKey)
    : null;

export async function POST(req: NextRequest) {
    if (!supabase) {
        return NextResponse.json({ success: true, message: 'Mock mode - no DB' });
    }

    try {
        const { sessionId, role, content, vectors } = await req.json();

        const { data, error } = await supabase
            .from('session_messages')
            .insert({
                session_id: sessionId,
                role,
                content,
                vectors: vectors || null
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, message: data });
    } catch (error) {
        console.error('Message Save Error:', error);
        return NextResponse.json(
            { error: '메시지 저장 실패' },
            { status: 500 }
        );
    }
}

// GET: 세션의 모든 메시지 불러오기
export async function GET(req: NextRequest) {
    if (!supabase) {
        return NextResponse.json({ messages: [] });
    }

    try {
        const { searchParams } = new URL(req.url);
        const sessionId = searchParams.get('sessionId');

        if (!sessionId) {
            return NextResponse.json({ error: 'sessionId required' }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('session_messages')
            .select('*')
            .eq('session_id', sessionId)
            .order('created_at', { ascending: true });

        if (error) throw error;

        return NextResponse.json({ messages: data || [] });
    } catch (error) {
        console.error('Message Load Error:', error);
        return NextResponse.json(
            { error: '메시지 불러오기 실패' },
            { status: 500 }
        );
    }
}
