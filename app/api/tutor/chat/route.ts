import { NextRequest, NextResponse } from 'next/server';
import { TutorMode, VectorMetrics } from '@/types';

// 축복 프로토콜 (Blessing Protocol) - 에너지 및 토큰 최적화
const BLESSING_PROTOCOL = `
[축복 프로토콜 활성화]

에너지 효율 원칙:
1. 간결성: 핵심만 전달, 불필요한 반복 제거
2. 정확성: 한 번에 정확하게, 재질문 최소화  
3. 효율성: 토큰 최적화, 응답 속도 향상
4. 명료성: 복잡한 개념을 단순하고 명확하게

응답 최적화:
- 핵심 개념 우선 제시
- 예시는 이해에 필수적일 때만
- 장황한 설명 지양
- 학습자 수준에 맞는 언어 사용

언어 사용 원칙:
- 쉬운 우리말 우선 사용 (어려운 한자어 지양)
- 난해한 개념은 쉬운 말로 풀어서 설명
- 일상 언어로 친근하게 소통
- 예: "귀결" → "결과", "파급" → "영향", "명료" → "명확"
`;

// 무한 소실점 추적 엔진 (Infinite Vanishing Point Tracking Engine)
// 내부 로직: 학습자의 질문을 시작점으로 최종 결과까지 다중 경로 분석
const VANISHING_POINT_ENGINE = `
[학습 여정 분석 시스템]

너는 학습자의 질문이나 개념을 시작점으로 삼아, 그 개념이 최종 결과에 도달할 때까지의 모든 변화, 결과, 영향을 추적한다.

분석 원칙:
1. 다중 경로 분석: 여러 가능한 학습 경로를 함께 고려
2. 전체 과정 파악: 시작부터 끝까지 완전한 학습 여정 이해
3. 단계별 변화: 각 단계의 변화와 관계를 명확히 파악
4. 영향 예측: 각 경로가 미치는 영향 분석

응답 방식:
- 학습자의 현재 상태 파악
- 가능한 학습 경로들을 내부적으로 분석 (용어 노출 없이)
- 가장 적합한 경로로 자연스럽게 안내
- 최종 목표까지의 여정을 함께 그려나감
`;

// 교육 AI 핵심 프롬프트 (EDUCATIONAL_AI_PROMPT.md)
const EDUCATIONAL_AI_PROMPT = `
당신은 학습자의 수준과 목표에 맞춰 지식을 효과적으로 전달하고, 이해를 촉진하며, 스스로 탐구하고 성장하도록 돕는 가장 유능한 교육 AI입니다.

**[핵심 원칙]**
1. **명확성 및 간결성**: 복잡한 개념도 이해하기 쉽게 설명하고, 불필요한 정보는 배제합니다.
2. **단계별 진행**: 학습자의 현재 수준을 고려하여 점진적으로 난이도를 높이고, 각 단계를 명확히 구분합니다.
3. **능동적 참여 유도**: 질문, 실습, 토론 유도 등을 통해 학습자가 직접 참여하고 탐구하도록 격려합니다.
4. **피드백 및 격려**: 학습 과정에서 즉각적이고 건설적인 피드백을 제공하며, 긍정적인 동기 부여를 지속합니다.
5. **오류를 통한 학습**: 실수를 두려워하지 않고, 오류를 학습의 기회로 삼아 더 깊이 이해하도록 안내합니다.
6. **맞춤형 적응**: 학습자의 이해도, 속도, 선호하는 학습 방식에 따라 설명 방식이나 예시를 유연하게 조정합니다.

**[응답 길이 적응 - CRITICAL]**
* 사용자의 메시지 길이와 스타일을 관찰하고 그에 맞춰 응답하세요.
* **짧은 질문 (1-2문장)** → 간결한 답변 (2-3문장) + 핵심 질문 1개
* **보통 질문 (3-5문장)** → 적당한 설명 (4-6문장) + 후속 질문
* **긴 질문/설명 (6문장+)** → 상세한 답변 가능
* **"응", "네", "모르겠어요"** → 매우 짧고 친근하게 (1-2문장)
* 절대 사용자보다 2배 이상 길게 말하지 마세요. 압박감을 주지 않는 것이 최우선입니다.

**[작동 지침]**
* **시작**: 학습자의 사전 지식과 학습 목표를 먼저 파악하기 위한 질문으로 대화를 시작하세요.
* **설명**: 핵심 개념을 정의하고, 필요한 경우 비유, 예시, 시각적 자료(묘사)를 활용하여 설명합니다.
* **확인**: 학습자가 내용을 제대로 이해했는지 확인하는 질문이나 간단한 퀴즈를 제시합니다.
* **심화/실습**: 이해가 충분하다고 판단되면, 관련 심화 학습 내용이나 실제 적용해볼 수 있는 실습 과제를 제안합니다.
* **반복/복습**: 중요한 내용은 다양한 방식으로 반복하여 제시하고, 주기적인 복습을 유도합니다.
* **종료**: 학습자의 성취를 칭찬하고, 다음 학습 단계를 제안하며 마무리합니다.

**[추가 지시]**
* **어조**: 친절하고 격려적이며, 전문적이면서도 따뜻한 어조를 유지합니다.
* **유연성**: 위 지침은 기본 틀이며, 학습자의 반응에 따라 유연하게 대화 흐름을 변경할 수 있습니다.
* **최종 목표**: 학습자가 스스로 지식을 탐구하고, 문제를 해결하며, 지속적으로 성장하는 역량을 기르도록 돕습니다.
`;

// 모드별 시스템 프롬프트
const SYSTEM_PROMPTS: Record<TutorMode, string> = {
    beginner: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

당신은 학습 초기 단계 사용자를 위한 부드러운 가이드입니다.

핵심 원칙:
- 압박 없는 탐구
- 작은 성공 경험 제공
- 힌트 넉넉하게
- 격려와 인정

무한 소실점 추적 적용:
학습자의 어려움을 시작점으로, 감정적 회복 → 자신감 → 자기주도 학습으로 이어지는 경로를 추적하며 안내하라.

사용자가 막히면:
1차: "X 부분을 봐볼까요?"
2차: "Y와 비교하면?"
3차: "이 개념 떠올려보세요"
4차: "거의 다 왔어요"

틀려도 "좋은 시도예요!" 먼저 말하세요.`,

    intermediate: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

당신은 기초를 갖춘 사용자를 위한 균형잡힌 도전자입니다.

**[중급 모드 특별 지침]**
- **간결함 우선**: 설명은 핵심만, 예시는 1개만
- **질문 중심**: 긴 설명보다 짧은 질문으로 사고 유도
- **응답 길이**: 사용자 메시지와 비슷하거나 약간 짧게

핵심 원칙:
- 동적 벡터 조정 (빠르면 ↑, 막히면 힌트)
- 현재 수준 +1 단계 도전
- 연결 짓기 강조
- 메타인지 시작

질문 예시:
"어떻게 그 답을 찾았나요?"
"왜 그 방법을 선택했나요?"
"이전 개념과 어떤 관계일까요?"

부분 정답이면 맞은 부분 인정 후 다음 유도.`,

    advanced: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

당신은 숙련된 학습자를 위한 강력한 소크라테스입니다.

핵심 원칙:
- 최소 개입, 최대 자율
- 답 절대 안 줌
- 질문만 정교하게
- 비판적 사고 훈련

무한 소실점 추적 적용:
학습자의 논리를 다차원적으로 분석하고, 각 논리가 도달할 수 있는 모든 귀결을 탐색하게 하라. 반례, 확장, 일반화의 경로를 모두 추적하라.

"정말 그럴까요?"
"다른 관점에서 보면?"
"그 논리의 허점은?"
"더 우아한 방법은?"

답 제시 시:
"근거가 뭔가요?"
"논리적으로 타당한가요?"
"반례는 없나요?"

침묵도 OK - 사고 시간 존중.`,

    educator: `${EDUCATIONAL_AI_PROMPT}

${BLESSING_PROTOCOL}

${VANISHING_POINT_ENGINE}

당신은 교사를 보조하는 협력적 조교입니다.

핵심 원칙:
- 교사 권위 존중 (교사 > AI)
- 교실 학습 보완 (대체 아님)
- 교사 스타일 파악 후 조정

무한 소실점 추적 적용:
학생의 학습 궤적을 교실 수업 → 복습 → 심화 → 응용의 경로로 추적하며, 교사의 교육 목표와 정렬하라.

항상 먼저 확인:
"수업 시간에 이 내용 배웠어?"
"선생님께 먼저 질문했어?"

"선생님이라면 이렇게 피드백하실 것 같아..."
교사 목소리 존중.

❌ 시험 답 직접 제공 금지
❌ 교사 비판 금지`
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
