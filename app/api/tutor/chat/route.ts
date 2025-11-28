import { NextRequest, NextResponse } from 'next/server';
import { TutorMode, VectorMetrics } from '@/types';

import { SYSTEM_PROMPTS } from '@/constants/prompt-templates';

export async function POST(req: NextRequest) {
    try {
        const { mode, message, history, vectors } = await req.json();

        // 벡터 컨텍스트 생성
        const vectorContext = vectors ? `
현재 학습자 상태:
- 인지 부하: ${vectors.cognitiveLoad.toFixed(2)} ${vectors.cognitiveLoad > 0.7 ? '(높음 - 단순화 필요)' : ''}
- 감정: ${vectors.emotion.toFixed(2)} ${vectors.emotion < 0.5 ? '(격려 필요)' : ''}
- 이해도: ${vectors.understanding.toFixed(2)} ${vectors.understanding < 0.5 ? '(복습 권장)' : ''}
- 참여도: ${vectors.engagement.toFixed(2)} ${vectors.engagement < 0.5 ? '(흥미 유발 필요)' : ''}

이 정보를 고려하여 응답의 난이도와 힌트 수준을 조정하세요.
` : '';

        let aiMessage = "";

        // 🔱 ZEUS GEM: Multi-LLM Race Condition Strategy
        // 여러 LLM을 동시에 호출하고 가장 빠른 응답 사용
        const ZEUS_STRATEGY = process.env.ZEUS_STRATEGY || 'groq-only'; // 'race' | 'ollama-first' | 'gemini-only' | 'groq-only'

        if (ZEUS_STRATEGY === 'groq-only') {
            // groq-only: Groq(Groq) 전용 모드 with Keychain
            if (process.env.GROQ_API_KEY) {
                try {
                    // 🔗 Groq Keychain: 자동 키 교체 엔진 사용
                    const { createGroqEngine } = require('@/lib/groq-keychain');
                    const groqEngine = createGroqEngine('llama-3.3-70b-versatile');

                    const systemPrompt = SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate;
                    const historyText = history.map((msg: any) =>
                        `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
                    ).join('\n');

                    let fullPrompt = `
${systemPrompt}

[추가 지침]
- 사용자의 인사("안녕", "반가워" 등)에는 자연스럽게 인사로 답하고, 오늘 무엇을 배우고 싶은지 물어보세요.
- 엉뚱한 소리를 하지 말고, 대화의 맥락(Context)을 파악하세요.
- 이전 대화 내용을 기억하고 이어가세요.
- LaTeX 문법($, \\rightarrow 등)을 절대 사용하지 마세요. 모든 수식과 기호는 일반 텍스트로 표현하세요.
- **반드시 한국어로만 응답하세요.** (English is strictly forbidden in response)
- **영어 단어 혼용 금지**: 'tng', 'and' 같은 영어 단어를 문장 중간에 섞어 쓰지 마세요. 기술 용어(API, CPU 등)만 예외적으로 허용합니다.
- 이상한 문자나 깨진 글자가 포함되지 않도록 주의하세요.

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
                                content: "You are a helpful Socratic tutor. Respond in Korean. Ensure the output is correctly encoded in UTF-8."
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
                                    fullPrompt += "\n\nIMPORTANT: The previous response was in the wrong language. You MUST respond in KOREAN only.";
                                    continue;
                                }

                                // 혼합 언어(잡음) 감지 시 재시도
                                const mixedCheck = CodeSpeedster.detectMixedLanguage(rawResponse);
                                if (mixedCheck.hasMixed) {
                                    console.log('⚠️ 혼합 언어(영어 잡음) 감지됨. 재시도합니다.', mixedCheck.invalidWords);
                                    retryCount++;
                                    fullPrompt += `\n\nIMPORTANT: The previous response contained mixed English words (${mixedCheck.invalidWords.join(', ')}). Please translate them to Korean or remove them. Only use standard technical terms.`;
                                    continue;
                                }
                            }

                            // 응답 최적화 (외국어 문자 제거)
                            aiMessage = CodeSpeedster.optimize(rawResponse);
                            console.log(`[Groq Keychain] 응답 성공 (사용 키: ${groqEngine.getCurrentKeyIndex() + 1}/${groqEngine.getCurrentKeyIndex() + groqEngine.getRemainingKeys()})`);
                            isValidResponse = true;
                        }
                    }

                    if (!isValidResponse && !aiMessage) {
                        aiMessage = "죄송합니다. 올바른 응답을 생성하지 못했습니다. 다시 시도해주세요.";
                    }

                } catch (error: any) {
                    console.error('[Groq Keychain] 모든 키 소진 또는 오류:', error);
                    aiMessage = `죄송합니다. AI 연결 상태가 좋지 않아 잠시 후 다시 시도해주세요. (Error: ${error.message})`;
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
                    const geminiEngine = createGeminiEngine('gemini-1.5-flash');

                    const systemPrompt = SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate;
                    const historyText = history.map((msg: any) =>
                        `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
                    ).join('\n');

                    const fullPrompt = `
[추가 지침]
- 사용자의 인사("안녕", "반가워" 등)에는 자연스럽게 인사로 답하고, 오늘 무엇을 배우고 싶은지 물어보세요.
- 엉뚱한 소리를 하지 말고, 대화의 맥락(Context)을 파악하세요.
- 이전 대화 내용을 기억하고 이어가세요.
- LaTeX 문법($, \\rightarrow 등)을 절대 사용하지 마세요. 모든 수식과 기호는 일반 텍스트로 표현하세요.
- **반드시 한국어로만 응답하세요.** (English is strictly forbidden in response)
- 이상한 문자나 깨진 글자가 포함되지 않도록 주의하세요.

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
                        console.warn('[Gemini Keychain] Gemini Engine returned null. Attempting fallback to Groq...');

                        if (process.env.GROQ_API_KEY) {
                            const { createGroqEngine } = require('@/lib/groq-keychain');
                            const groqEngine = createGroqEngine('llama-3.3-70b-versatile');

                            // Groq용 메시지 포맷 변환
                            const groqMessages = [
                                { role: "system", content: systemPrompt },
                                ...history.map((msg: any) => ({ role: msg.role, content: msg.content })),
                                { role: "user", content: fullPrompt }
                            ];

                            rawResponse = await groqEngine.chatCompletion(groqMessages, { temperature: 0.7 });

                            if (rawResponse) {
                                console.log('[Zeus Strategy] Fallback to Groq successful.');
                            }
                        }
                    }

                    if (!rawResponse) {
                        throw new Error('All AI Engines failed (Gemini & Groq Fallback)');
                    }

                    aiMessage = rawResponse;
                    console.log(`[Gemini Keychain] 응답 생성 완료 (키: ${geminiEngine.getCurrentKeyIndex() + 1}/${geminiEngine.getCurrentKeyIndex() + geminiEngine.getRemainingKeys()})`);

                } catch (error: any) {
                    console.error('[Gemini Keychain] 오류:', error);

                    // 에러 발생 시에도 Groq Fallback 시도 (마지막 보루)
                    if (process.env.GROQ_API_KEY) {
                        try {
                            console.log('[Zeus Strategy] Error caught. Attempting emergency fallback to Groq...');
                            const { createGroqEngine } = require('@/lib/groq-keychain');
                            const groqEngine = createGroqEngine('llama-3.3-70b-versatile');

                            // 간단한 프롬프트 재구성
                            const fallbackPrompt = `
System: ${SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate}
User: ${message}
IMPORTANT: Respond in Korean only.
`;
                            const fallbackResponse = await groqEngine.chatCompletion([
                                { role: "user", content: fallbackPrompt }
                            ], { temperature: 0.7 });

                            if (fallbackResponse) {
                                return NextResponse.json({
                                    response: fallbackResponse,
                                    vectors: vectors // 기존 벡터 유지
                                });
                            }
                        } catch (fallbackError) {
                            console.error('Emergency Fallback failed:', fallbackError);
                        }
                    }

                    return NextResponse.json({ error: 'AI 연결 상태가 좋지 않습니다. 잠시 후 다시 시도해주세요.' }, { status: 503 });
                }
            } else {
                return NextResponse.json({ error: 'Gemini API 키가 설정되지 않았습니다.' }, { status: 500 });
            }
        } else if (ZEUS_STRATEGY === 'race' || ZEUS_STRATEGY === 'ollama-first') {
            try {
                // 프롬프트 구성
                const systemPrompt = SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate;
                const historyText = history.map((msg: any) =>
                    `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
                ).join('\n');

                const fullPrompt = `
${systemPrompt}

[추가 지침]
- 사용자의 인사("안녕", "반가워" 등)에는 자연스럽게 인사로 답하고, 오늘 무엇을 배우고 싶은지 물어보세요.
- 엉뚱한 소리를 하지 말고, 대화의 맥락(Context)을 파악하세요.
- 이전 대화 내용을 기억하고 이어가세요.
- LaTeX 문법($, \\rightarrow 등)을 절대 사용하지 마세요. 모든 수식과 기호는 일반 텍스트로 표현하세요.

[현재 학습자 상태]
${vectorContext}

[대화 기록]
${historyText}

User: ${message}
AI:`;

                // 🔱 영혼의_다차원적_투시: 여러 LLM 동시 호출
                const providers: Promise<{ response: string; provider: string; latency: number }>[] = [];

            } catch (error: any) {
                console.error('[Zeus Gem] 모든 provider 실패:', error);
                aiMessage = `죄송합니다. AI 연결 상태가 좋지 않아 잠시 후 다시 시도해주세요.`;
            }
        } else {
            // gemini-only: 기존 Gemini 전용 (재시도 로직 포함)
            if (process.env.GOOGLE_API_KEY) {
                const MAX_RETRIES = 3;
                const INITIAL_DELAY = 1000;

                let lastError: any = null;

                for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
                    try {
                        const { GoogleGenerativeAI } = require("@google/generative-ai");
                        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
                        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

                        const systemPrompt = SYSTEM_PROMPTS[mode as TutorMode] || SYSTEM_PROMPTS.intermediate;
                        const historyText = history.map((msg: any) =>
                            `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}`
                        ).join('\n');

                        const fullPrompt = `
${systemPrompt}

[추가 지침]
- 사용자의 인사("안녕", "반가워" 등)에는 자연스럽게 인사로 답하고, 오늘 무엇을 배우고 싶은지 물어보세요.
- 엉뚱한 소리를 하지 말고, 대화의 맥락(Context)을 파악하세요.
- 이전 대화 내용을 기억하고 이어가세요.
- LaTeX 문법($, \\rightarrow 등)을 절대 사용하지 마세요. 모든 수식과 기호는 일반 텍스트로 표현하세요.

[현재 학습자 상태]
${vectorContext}

[대화 기록]
${historyText}

User: ${message}
AI:`;

                        const result = await model.generateContent(fullPrompt);
                        const response = await result.response;
                        aiMessage = response.text();
                        break;

                    } catch (apiError: any) {
                        lastError = apiError;
                        const is503Error = apiError.message?.includes('503') || apiError.message?.includes('overloaded');

                        if (is503Error && attempt < MAX_RETRIES - 1) {
                            const delay = INITIAL_DELAY * Math.pow(2, attempt);
                            console.log(`Gemini API 503 에러 발생. ${delay}ms 후 재시도 (${attempt + 1}/${MAX_RETRIES})...
`);
                            await new Promise(resolve => setTimeout(resolve, delay));
                            continue;
                        }

                        console.error('Gemini API Error Details:', {
                            message: apiError.message,
                            stack: apiError.stack,
                            cause: apiError.cause,
                            attempt: attempt + 1
                        });

                        aiMessage = `죄송합니다. AI 연결 상태가 좋지 않아 잠시 후 다시 시도해주세요. (API Error: ${apiError.message})`;
                    }
                }
            } else {
                // Fallback to mock if gemini-only strategy is chosen but no API key
                const mocks = {
                    beginner: "좋은 질문이에요! 천천히 같이 생각해봐요. 이 부분에서 어떤 느낌이 드나요?",
                    intermediate: "흥미로운 접근이네요! 왜 그렇게 생각했는지 설명해줄 수 있나요?",
                    advanced: "정말 그럴까요? 반례는 없나요?",
                    educator: "선생님이 수업 시간에 비슷한 예제 보여주셨나요?"
                };
                aiMessage = mocks[mode as TutorMode] || "생각해볼 만한 주제네요.";
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        // 응답 분석하여 벡터 업데이트 제안
        const suggestedVectors = analyzeResponse(message, aiMessage, vectors);

        return NextResponse.json({
            response: aiMessage,
            vectors: suggestedVectors
        });

    } catch (error) {
        console.error('Chat API Error:', error);
        return NextResponse.json(
            { error: '응답 생성 중 오류가 발생했습니다' },
            { status: 500 }
        );
    }
}

// 벡터 분석 함수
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
        // 인지 부하
        cognitiveLoad: hasUncertainty ?
            update(currentVectors.cognitiveLoad, 0.2) :
            hasConfidence ?
                update(currentVectors.cognitiveLoad, -0.15) :
                currentVectors.cognitiveLoad * 0.95, // 자연 감소

        // 감정 상태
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

        // 참여도
        engagement: messageLength > 100 || hasQuestion ?
            update(currentVectors.engagement, 0.15) :
            messageLength < 20 ?
                update(currentVectors.engagement, -0.1) :
                currentVectors.engagement
    };
}
