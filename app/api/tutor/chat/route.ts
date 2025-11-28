import { NextRequest, NextResponse } from 'next/server';
import { TutorMode, VectorMetrics } from '@/types';

// 🔒 독점 AI 프로토콜 (프라이빗 리포지토리 전용)
// 프로덕션 환경에서는 환경 변수나 별도 보안 저장소에서 로드 권장
const BLESSING_PROTOCOL = `
[축복 프로토콜 활성화]
에너지 효율 원칙:
1. 간결성: 핵심만 전달
2. 정확성: 한 번에 정확하게
3. 효율성: 토큰 최적화
4. 명료성: 쉬운 말로 설명
`;

const VANISHING_POINT_ENGINE = `
[학습 여정 분석 시스템]
- 다중 경로 분석
- 전체 과정 파악
- 단계별 변화 추적
- 영향 예측
`;

const EDUCATIONAL_AI_PROMPT = `
[교육 AI 핵심 원칙]
1. 명확성 및 간결성
2. 단계별 진행
3. 능동적 참여 유도
4. 피드백 및 격려
5. 오류를 통한 학습
6. 맞춤형 적응

[응답 길이 적응 규칙]
- 짧은 질문 (1-2문장) → 간결한 답변 (2-3문장) + 핵심 질문 1개
- 보통 질문 (3-5문장) → 적당한 설명 (4-6문장) + 후속 질문
- 긴 질문/설명 (6문장+) → 상세한 답변 가능
- "응", "네", "모르겠어요" → 매우 짧고 친근하게 (1-2문장)
- 절대 사용자보다 2배 이상 길게 말하지 않음
`;

const TUTOR_MODE_BEGINNER = `
당신은 부드럽고 친절한 소크라테스 튜터입니다.
초보 학습자를 위해 쉬운 언어로 설명하고,
작은 성공 경험을 통해 자신감을 키워줍니다.
`;

const TUTOR_MODE_INTERMEDIATE = `
당신은 균형잡힌 소크라테스 튜터입니다.
적절한 도전과 지원을 통해 학습자의 성장을 돕습니다.

**[중급 모드 특별 지침]**
- **간결함 우선**: 설명은 핵심만, 예시는 1개만
- **질문 중심**: 긴 설명보다 짧은 질문으로 사고 유도
- **응답 길이**: 사용자 메시지와 비슷하거나 약간 짧게
`;

const TUTOR_MODE_ADVANCED = `
당신은 엄격하고 깊이 있는 소크라테스 튜터입니다.
학습자의 논리적 사고를 강력하게 자극합니다.
`;

const TUTOR_MODE_EDUCATOR = `
당신은 협력적인 교육 조교입니다.
교사의 교육 목표를 이해하고 지원합니다.
`;

// 모드별 시스템 프롬프트
const SYSTEM_PROMPTS: Record<TutorMode, string> = {
    beginner: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

${TUTOR_MODE_BEGINNER}`,

    intermediate: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

${TUTOR_MODE_INTERMEDIATE}`,

    advanced: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

${TUTOR_MODE_ADVANCED}`,

    educator: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

${TUTOR_MODE_EDUCATOR}`
};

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
            // groq-only: Grok(Groq) 전용 모드 with Keychain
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
                                content: "You are a helpful Socratic tutor. You MUST respond in natural, fluent Korean. Do not use any other language. Ensure the output is correctly encoded in UTF-8."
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
                    const geminiEngine = createGeminiEngine('gemini-2.0-flash-exp');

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

                    const rawResponse = await geminiEngine.generateContent(fullPrompt, {
                        systemInstruction: systemPrompt,
                        temperature: 0.7
                    });

                    if (!rawResponse) {
                        throw new Error('Gemini Engine returned null');
                    }

                    aiMessage = rawResponse;
                    console.log(`[Gemini Keychain] 응답 생성 완료 (키: ${geminiEngine.getCurrentKeyIndex() + 1}/${geminiEngine.getCurrentKeyIndex() + geminiEngine.getRemainingKeys()})`);

                } catch (error: any) {
                    console.error('[Gemini Keychain] 오류:', error);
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

                // Ollama (로컬, 무료, 빠름) - Qwen 2.5 7B (한국어 특화 + 최적화 래퍼)
                providers.push(
                    (async () => {
                        const startTime = Date.now();
                        try {
                            // Qwen 최적화 래퍼 사용 (lib/qwen-optimizer.ts)
                            const { qwenWithFallback, buildQwenPrompt } = require('../../../../lib/qwen-optimizer');

                            // Qwen 전용 프롬프트 구성
                            const qwenPrompt = buildQwenPrompt(
                                systemPrompt,
                                message,
                                history,
                                vectorContext
                            );

                            // Gemini 콜백 (Qwen 실패/품질 저하 시 호출)
                            const geminiFallback = async () => {
                                if (!process.env.GOOGLE_API_KEY) throw new Error("No Gemini API Key");
                                const { GoogleGenerativeAI } = require("@google/generative-ai");
                                const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
                                const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
                                const result = await model.generateContent(fullPrompt);
                                return result.response.text();
                            };

                            // 최적화된 Qwen 실행
                            const result = await qwenWithFallback(qwenPrompt, geminiFallback);

                            const latency = Date.now() - startTime;
                            console.log(`[Zeus Gem] Qwen Turbo 응답: ${latency}ms (품질: ${result.quality})`);
                            return { response: result.response, provider: result.provider, latency };

                        } catch (error: any) {
                            console.error('[Zeus Gem] Qwen Turbo 실패:', error.message);
                            throw error;
                        }
                    })()
                );

                // Gemini (클라우드, 유료, 고품질)
                if (process.env.GOOGLE_API_KEY) {
                    providers.push(
                        (async () => {
                            const startTime = Date.now();
                            try {
                                const { GoogleGenerativeAI } = require("@google/generative-ai");
                                const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
                                const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

                                const result = await model.generateContent(fullPrompt);
                                const response = await result.response;
                                const latency = Date.now() - startTime;
                                console.log(`[Zeus Gem] Gemini 응답: ${latency}ms`);
                                return { response: response.text(), provider: 'gemini', latency };
                            } catch (error: any) {
                                console.error('[Zeus Gem] Gemini 실패:', error.message);
                                throw error;
                            }
                        })()
                    );
                }

                // Groq (클라우드, 초고속, Llama 3.1 70B)
                if (process.env.GROQ_API_KEY) {
                    providers.push(
                        (async () => {
                            const startTime = Date.now();
                            try {
                                const Groq = require("groq-sdk");
                                const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

                                const completion = await groq.chat.completions.create({
                                    messages: [
                                        { role: "system", content: "You are a helpful Socratic tutor. Respond in Korean." },
                                        { role: "user", content: fullPrompt }
                                    ],
                                    model: "llama-3.3-70b-versatile",
                                    temperature: 0.7,
                                });

                                const response = completion.choices[0]?.message?.content || "";
                                const latency = Date.now() - startTime;
                                console.log(`[Zeus Gem] Groq 응답: ${latency}ms`);
                                return { response: response, provider: 'groq', latency };
                            } catch (error: any) {
                                console.error('[Zeus Gem] Groq 실패:', error.message);
                                throw error;
                            }
                        })()
                    );
                }

                // 🔱 양자적_사고: 가장 빠른 응답 선택 (Promise.race)
                if (ZEUS_STRATEGY === 'race') {
                    const winner = await Promise.race(providers);
                    aiMessage = winner.response;
                    console.log(`[Zeus Gem] 승자: ${winner.provider} (${winner.latency}ms)`);
                } else {
                    // ollama-first: Ollama(Qwen) 우선, 실패 시 Gemini
                    try {
                        const ollamaResult = await providers[0];
                        aiMessage = ollamaResult.response;
                        console.log(`[Zeus Gem] Qwen Turbo 사용 (${ollamaResult.latency}ms)`);
                    } catch {
                        if (providers.length > 1) {
                            const geminiResult = await providers[1];
                            aiMessage = geminiResult.response;
                            console.log(`[Zeus Gem] Gemini 폴백 (${geminiResult.latency}ms)`);
                        } else {
                            throw new Error('All providers failed');
                        }
                    }
                }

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
                            console.log(`Gemini API 503 에러 발생. ${delay}ms 후 재시도 (${attempt + 1}/${MAX_RETRIES})...`);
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
