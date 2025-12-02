import { NextRequest, NextResponse } from 'next/server';
import { TutorMode, VectorMetrics } from '@/types';

import { SYSTEM_PROMPTS } from '@/constants/prompt-templates';

export async function POST(req: NextRequest) {
    try {
        const { mode, message, history, vectors } = await req.json();

        // 학습 공명 컨텍스트 생성
        const vectorContext = vectors ? `
현재 학습 공명 상태:
- 여유도: ${(1 - vectors.cognitiveLoad).toFixed(2)} ${vectors.cognitiveLoad > 0.7 ? '(부담스러워함 - 쉽게 설명 필요)' : '(여유로움)'}
- 마음 상태: ${vectors.emotion.toFixed(2)} ${vectors.emotion < 0.5 ? '(격려와 응원 필요)' : '(긍정적)'}
- 이해도: ${vectors.understanding.toFixed(2)} ${vectors.understanding < 0.5 ? '(복습 권장)' : '(잘 이해함)'}
- 적극성: ${vectors.engagement.toFixed(2)} ${vectors.engagement < 0.5 ? '(흥미 유발 필요)' : '(적극적)'}

이 학습 공명 정보를 고려하여 응답의 난이도와 힌트 수준을 조정하세요.
` : '';

        let aiMessage = "";

        // 🔱 ZEUS GEM: Multi-LLM Race Condition Strategy
        // 여러 LLM을 동시에 호출하고 가장 빠른 응답 사용
        const ZEUS_STRATEGY = process.env.ZEUS_STRATEGY || 'groq-only'; // 'race' | 'ollama-first' | 'gemini-only' | 'groq-only'

        console.log(`[Chat API] Strategy: ${ZEUS_STRATEGY}`);
        console.log(`[Chat API] Gemini Key Present: ${!!process.env.GOOGLE_API_KEY}`);

        if (ZEUS_STRATEGY === 'groq-only') {
            // groq-only: Groq 전용 모드 with Keychain
            if (process.env.GROQ_API_KEY) {
                try {
                    // 🔗 Groq Keychain: 자동 키 교체 엔진 사용
                    const { createGroqEngine } = require('@/lib/groq-keychain');
                    const { PURE_KOREAN_ENFORCEMENT } = require('@/constants/prompt-templates');
                    const groqEngine = createGroqEngine('llama-3.3-70b-versatile');

                    const systemPrompt = SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate;
                    const historyText = history.map((msg: any) =>
                        `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
                    ).join('\n');

                    // 프롬프트 구성 (중앙화된 상수 사용)
                    const fullPrompt = `
${PURE_KOREAN_ENFORCEMENT}

[현재 학습자 상태]
${vectorContext}

[대화 기록]
${historyText}

User: ${message}
AI:`;

                    // 재시도 로직 (언어 감지 실패 시)
                    let retryCount = 0;
                    const MAX_RETRIES = 2;
                    let isValidResponse = false;

                    while (retryCount < MAX_RETRIES && !isValidResponse) {
                        // Keychain을 통한 API 호출 (자동 키 교체 지원)
                        const rawResponse = await groqEngine.chatCompletion([
                            {
                                role: "system",
                                content: systemPrompt
                            },
                            { role: "user", content: fullPrompt }
                        ], {
                            temperature: 0.7
                        });

                        if (!rawResponse) {
                            aiMessage = "죄송합니다. AI 연결 상태가 좋지 않아 잠시 후 다시 시도해주세요.";
                            break;
                        } else {
                            // ⚡️ Code Speedster: 언어 감지 및 검증
                            const { CodeSpeedster } = require('@/lib/code-speedster');
                            const validation = CodeSpeedster.validate(rawResponse);

                            if (!validation.isValid) {
                                console.warn(`[Code Speedster] 응답 품질 문제 (시도 ${retryCount + 1}/${MAX_RETRIES}):`, validation.issues);
                                console.warn('[Code Speedster] 감지된 언어:', validation.detectedLanguage);

                                // 언어 문제(외국어 또는 혼합 언어)가 감지되면 재시도
                                if (validation.detectedLanguage !== 'kor' && validation.detectedLanguage !== 'eng' && validation.detectedLanguage !== 'und') {
                                    console.log('⚠️ 잘못된 언어 감지됨. 재시도합니다.');
                                    retryCount++;
                                    continue;
                                }

                                // 혼합 언어(잡음) 감지 시 재시도
                                const mixedCheck = CodeSpeedster.detectMixedLanguage(rawResponse);
                                if (mixedCheck.hasMixed) {
                                    console.log('⚠️ 혼합 언어(영어 잡음) 감지됨. 재시도합니다.', mixedCheck.invalidWords);
                                    retryCount++;
                                    continue;
                                }
                            }

                            // 응답 최적화 (외국어 문자 제거)
                            aiMessage = CodeSpeedster.optimize(rawResponse);
                            console.log(`[Groq Keychain] 응답 성공 (키: ${groqEngine.getCurrentKeyIndex() + 1})`);
                            isValidResponse = true;
                        }
                    }

                    if (!isValidResponse && !aiMessage) {
                        aiMessage = "죄송합니다. 올바른 응답을 생성하지 못했습니다. 다시 시도해주세요.";
                    }

                } catch (error: any) {
                    console.error('[Groq Keychain] 모든 키 소진 또는 오류:', error);
                    aiMessage = `죄송합니다. AI 연결 상태가 좋지 않아 잠시 후 다시 시도해주세요. (Debug: ${error.message})`;
                }
            } else {
                // Fallback to mock if groq-only strategy is chosen but no API key
                const mocks = {
                    beginner: "좋은 질문이에요! 천천히 같이 생각해봐요. 이 부분에서 어떤 느낌이 드나요?",
                    intermediate: "흥미로운 접근이네요! 왜 그렇게 생각했는지 설명해줄 수 있나요?",
                    advanced: "정말 그럴까요? 반례는 없나요?",
                    educator: "선생님이 수업 시간에 비슷한 예제 보여주셨나요?"
                };
                aiMessage = mocks[mode as TutorMode] || "생각해볼 만한 주제네요.";
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        } else if (ZEUS_STRATEGY === 'gemini-only') {
            // gemini-only: Gemini 전용 모드 with Keychain
            if (process.env.GOOGLE_API_KEY) {
                try {
                    // 🔗 Gemini Keychain: 자동 키 교체 엔진 사용
                    const { createGeminiEngine } = require('@/lib/gemini-keychain');
                    const { PURE_KOREAN_ENFORCEMENT } = require('@/constants/prompt-templates');
                    const geminiEngine = createGeminiEngine('gemini-2.5-flash-preview-09-2025');

                    const systemPrompt = SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate;
                    const historyText = history.map((msg: any) =>
                        `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
                    ).join('\n');

                    // 프롬프트 구성 (중앙화된 상수 사용)
                    const fullPrompt = `
${PURE_KOREAN_ENFORCEMENT}

[현재 학습자 상태]
${vectorContext}

[대화 기록]
${historyText}

User: ${message}
AI:`;

                    let rawResponse = await geminiEngine.generateContent(fullPrompt, {
                        systemInstruction: systemPrompt,
                        temperature: 0.7
                    });

                    if (!rawResponse) {
                        throw new Error('Gemini Engine returned null (No Fallback Allowed)');
                    }

                    aiMessage = rawResponse;
                    console.log(`[Gemini Keychain] 응답 생성 완료 (키: ${geminiEngine.getCurrentKeyIndex() + 1})`);

                } catch (error: any) {
                    console.error('[Gemini Keychain] 오류:', error);
                    return NextResponse.json({
                        error: `AI 연결 상태가 좋지 않습니다. (Debug: ${error.message})`
                    }, { status: 503 });
                }
            } else {
                return NextResponse.json({ error: 'Gemini API 키가 설정되지 않았습니다.' }, { status: 500 });
            }
        } else {
            // Unknown strategy or fallback
            console.warn(`Unknown ZEUS_STRATEGY: ${ZEUS_STRATEGY}. Defaulting to error.`);
            return NextResponse.json({ error: 'Invalid AI Strategy Configuration' }, { status: 500 });
        }

        // 응답 분석하여 벡터 업데이트 제안
        const suggestedVectors = analyzeResponse(message, aiMessage, vectors);

        return NextResponse.json({
            response: aiMessage,
            vectors: suggestedVectors
        });

    } catch (error: any) {
        try {
            const fs = require('fs');
            const path = require('path');
            const logPath = path.join(process.cwd(), 'debug-chat.log');
            fs.appendFileSync(logPath, `[${new Date().toISOString()}] Error: ${error.message}\n${error.stack}\n`);
        } catch (e) {
            console.error('Failed to write log file:', e);
        }
        console.error('Chat API Error:', error);
        return NextResponse.json(
            { error: '응답 생성 중 오류가 발생했습니다' },
            { status: 500 }
        );
    }
}

// 학습 공명 분석 함수
function analyzeResponse(
    userMessage: string,
    aiResponse: string,
    currentVectors: VectorMetrics
): VectorMetrics {
    // 사용자 메시지 분석
    const hasUncertainty = /모르|어려|힘들|포기|복잡/.test(userMessage);
    const hasConfidence = /알았|이해|쉬워|재밌|좋아/.test(userMessage);
    const hasQuestion = /\?|왜|어떻게|무엇/.test(userMessage);
    const messageLength = userMessage.length;

    // AI 응답 분석
    const aiGaveHint = /힌트|도움|같이|함께|봐볼까/.test(aiResponse);

    // Safe update helper
    const update = (val: number, change: number) => Math.max(0, Math.min(1, val + change));

    return {
        // 여유도 (낮을수록 부담 느낌)
        cognitiveLoad: hasUncertainty ?
            update(currentVectors.cognitiveLoad, 0.2) :
            hasConfidence ?
                update(currentVectors.cognitiveLoad, -0.15) :
                currentVectors.cognitiveLoad * 0.95, // 자연 감소

        // 마음 상태
        emotion: hasConfidence ?
            update(currentVectors.emotion, 0.15) :
            hasUncertainty ?
                update(currentVectors.emotion, -0.1) :
                currentVectors.emotion,

        // 이해도
        understanding: hasConfidence ?
            update(currentVectors.understanding, 0.2) :
            aiGaveHint ?
                currentVectors.understanding :
                update(currentVectors.understanding, 0.05),

        // 적극성
        engagement: messageLength > 100 || hasQuestion ?
            update(currentVectors.engagement, 0.15) :
            messageLength < 20 ?
                update(currentVectors.engagement, -0.1) :
                currentVectors.engagement
    };
}
