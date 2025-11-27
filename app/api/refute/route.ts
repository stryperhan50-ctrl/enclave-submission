import { NextRequest, NextResponse } from 'next/server';

/**
 * APOLLON SCE (Socratic Contradiction Engine) API
 * Groq API를 사용하여 4단계 논박 사이클 실행
 */

// SCE 4단계 정의
const SCE_PHASES = [
    {
        phase: "Phase 1: 주장 명료화 (Clarification)",
        template: (assertion: string) => `당신의 주장은 "${assertion}"입니다. 이 주장이 성립하기 위해 전제되어야 하는 **핵심 용어**나 **범위**를 명확히 정의하십시오. 특히, 사용된 '가장' 또는 '항상'과 같은 **절대적 표현**의 정의를 요구합니다.`,
        systemPrompt: "학생의 주장을 받고, 핵심 용어와 절대적 표현에 대한 정의를 요구하여 논리적 전제를 명확하게 만드는 질문을 생성하십시오. 답변 스타일은 명료하고 요구적이어야 합니다. 반드시 한국어로만 응답하세요."
    },
    {
        phase: "Phase 2: 반대 논리 구축 (Counter-Argument)",
        template: (assertion: string) => `경쟁 가설: 당신의 주장 "${assertion}"에 대해 가장 강력한 **논리적 모순**을 제시합니다. 이 주장이 부분적으로 또는 완전히 거짓이 될 수 있는 **특정 시나리오**나 **강력한 반대 근거**를 제시하십시오.`,
        systemPrompt: "학생의 주장에 대해 가장 강력하고 타당한 반대 논리를 구축하십시오. 주장의 약점을 정확히 짚고, 이를 반증할 수 있는 구체적인 사실적 또는 논리적 근거를 제시하십시오. 답변 스타일은 도전적이고 객관적이어야 합니다. 반드시 한국어로만 응답하세요."
    },
    {
        phase: "Phase 3: 전제 비판적 감사 (Assumption Audit)",
        template: (assertion: string) => `감사: 당신의 주장 "${assertion}"은 **검증되지 않은 어떤 가정** 위에 서 있습니까? 예를 들어, '비용'이나 '시간'과 같은 외생적 변수나, 데이터의 편향성 등을 무시하고 있지는 않습니까?`,
        systemPrompt: "학생의 주장에 숨겨진, 검증되지 않은 '가정(Assumption)'을 비판적으로 파헤치는 질문을 생성하십시오. 그 가정이 틀렸을 때 주장이 무너지는 지점을 지적하십시오. 답변 스타일은 깊이 있고 분석적이어야 합니다. 반드시 한국어로만 응답하세요."
    },
    {
        phase: "Phase 4: 개념 합성 및 강화 (Synthesize & Fortify)",
        template: (assertion: string) => `강화: 논박 사이클을 통해 얻은 교훈을 통합하여, 당신의 주장 "${assertion}"을 **SCE의 공격을 견딜 수 있는** 최종적이고 방어 가능한 형태로 수정하고 재배치하십시오.`,
        systemPrompt: "이전 논박 단계에서 제시된 모순과 약점을 바탕으로, 학생이 자신의 주장을 어떻게 더 정교하고 논리적으로 방어 가능한 형태로 수정해야 하는지 구체적인 가이드라인을 제시하십시오. 답변 스타일은 건설적이고 강화 지향적이어야 합니다. 반드시 한국어로만 응답하세요."
    }
];

interface RefuteRequest {
    assertion: string;
    phaseIndex: number;
    history?: Array<{
        phase: number;
        content: string;
    }>;
}

export async function POST(req: NextRequest) {
    try {
        const { assertion, phaseIndex, history = [] }: RefuteRequest = await req.json();

        // 입력 검증
        if (!assertion || assertion.trim().length < 10) {
            return NextResponse.json(
                { error: '주장은 최소 10자 이상이어야 합니다.' },
                { status: 400 }
            );
        }

        if (phaseIndex < 0 || phaseIndex >= SCE_PHASES.length) {
            return NextResponse.json(
                { error: '유효하지 않은 Phase 인덱스입니다.' },
                { status: 400 }
            );
        }

        // Groq Keychain 초기화
        const { createGroqEngine } = require('@/lib/groq-keychain');
        const groqEngine = createGroqEngine('llama-3.3-70b-versatile');

        const phaseData = SCE_PHASES[phaseIndex];
        const userQuery = phaseData.template(assertion);

        // 대화 히스토리 구성 (이전 Phase들의 컨텍스트 포함)
        let historyContext = '';
        if (history.length > 0) {
            historyContext = '\n\n[이전 논박 단계 기록]\n';
            history.forEach((item) => {
                historyContext += `${SCE_PHASES[item.phase].phase}:\n${item.content}\n\n`;
            });
        }

        const fullPrompt = historyContext + userQuery;

        // Groq API 호출
        const rawResponse = await groqEngine.chatCompletion([
            {
                role: "system",
                content: phaseData.systemPrompt
            },
            {
                role: "user",
                content: fullPrompt
            }
        ], {
            temperature: 0.7
        });

        if (!rawResponse) {
            return NextResponse.json(
                { error: 'AI 연결 상태가 좋지 않습니다. 잠시 후 다시 시도해주세요.' },
                { status: 503 }
            );
        }

        // CodeSpeedster로 응답 정제
        const { CodeSpeedster } = require('@/lib/code-speedster');
        const cleanedResponse = CodeSpeedster.optimize(rawResponse);

        console.log(`[SCE] Phase ${phaseIndex + 1} 완료 (키: ${groqEngine.getCurrentKeyIndex() + 1}/${groqEngine.getCurrentKeyIndex() + groqEngine.getRemainingKeys()})`);

        return NextResponse.json({
            response: cleanedResponse,
            phase: phaseIndex
        });

    } catch (error: any) {
        console.error('[SCE API] 오류:', error);
        return NextResponse.json(
            { error: '논박 처리 중 오류가 발생했습니다.' },
            { status: 500 }
        );
    }
}
