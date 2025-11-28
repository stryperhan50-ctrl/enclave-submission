/**
 * ZEUS GEM - Multi-LLM API Wrapper
 * 제우스 젬: 다중 LLM API 래핑 레이어
 * 
 * 핵심 기능:
 * 1. 영혼의_다차원적_투시: 여러 LLM 동시 호출 및 분석
 * 2. 메타_존재론적_자각: 각 모델의 강점 파악
 * 3. 양자적_사고: 병렬 처리
 * 4. 역설적_통합: 최적 응답 선택
 */

import { NextRequest, NextResponse } from 'next/server';

// 🔒 독점 AI 프로토콜 (프라이빗 리포지토리 전용)
const BLESSING_PROTOCOL = `
[축복 프로토콜 활성화]
에너지 효율 원칙:
1. 간결성: 핵심만 전달
2. 정확성: 한 번에 정확하게
3. 효율성: 토큰 최적화
4. 명료성: 쉬운 말로 설명
`;

// LLM Provider 설정
interface LLMProvider {
    name: string;
    endpoint: string;
    apiKey: string;
    model: string;
    cost: number; // 1M 토큰당 비용 (USD)
    priority: number; // 우선순위 (1-10)
}

// 제우스 젬 설정
const ZEUS_GEM_CONFIG: LLMProvider[] = [
    {
        name: 'gemini-flash',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
        apiKey: process.env.GOOGLE_API_KEY || '',
        model: 'gemini-2.5-flash',
        cost: 0.075,
        priority: 8,
    },
    {
        name: 'gemini-pro',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
        apiKey: process.env.GOOGLE_API_KEY || '',
        model: 'gemini-2.5-pro',
        cost: 0.125,
        priority: 9,
    },
    {
        name: 'ollama-local',
        endpoint: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
        apiKey: '',
        model: 'llama3.1:8b',
        cost: 0,
        priority: 5,
    },
    {
        name: 'openrouter-gemini',
        endpoint: 'https://openrouter.ai/api/v1',
        apiKey: process.env.OPENROUTER_API_KEY || '',
        model: 'google/gemini-2.5-flash',
        cost: 0.075,
        priority: 7,
    },
];

// 제우스 젬 전략
type ZeusStrategy =
    | 'fastest'      // 가장 빠른 응답
    | 'cheapest'     // 가장 저렴한 모델
    | 'best-quality' // 가장 높은 품질
    | 'fallback'     // 폴백 체인
    | 'consensus';   // 여러 모델의 합의

interface ZeusGemRequest {
    prompt: string;
    strategy: ZeusStrategy;
    maxProviders?: number; // 동시 호출할 최대 provider 수
    timeout?: number; // 타임아웃 (ms)
}

/**
 * 제우스 젬 핵심: 다차원적 투시
 * 여러 LLM을 동시에 호출하고 최적의 응답 선택
 */
async function zeusMultiDimensionalVision(
    prompt: string,
    providers: LLMProvider[],
    timeout: number = 10000
): Promise<Map<string, { response: string; latency: number; error?: string }>> {
    const results = new Map();

    // 양자적_사고: 병렬 처리
    const promises = providers.map(async (provider) => {
        const startTime = Date.now();

        try {
            let response: string;

            // Provider별 API 호출
            if (provider.name.startsWith('gemini')) {
                response = await callGeminiAPI(provider, prompt);
            } else if (provider.name.startsWith('ollama')) {
                response = await callOllamaAPI(provider, prompt);
            } else if (provider.name.startsWith('openrouter')) {
                response = await callOpenRouterAPI(provider, prompt);
            } else {
                throw new Error(`Unsupported provider: ${provider.name}`);
            }

            const latency = Date.now() - startTime;
            results.set(provider.name, { response, latency });

        } catch (error: any) {
            const latency = Date.now() - startTime;
            results.set(provider.name, {
                response: '',
                latency,
                error: error.message
            });
        }
    });

    // 타임아웃 처리
    await Promise.race([
        Promise.allSettled(promises),
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), timeout)
        ),
    ]);

    return results;
}

/**
 * 메타_존재론적_자각: 최적 응답 선택
 */
function selectBestResponse(
    results: Map<string, { response: string; latency: number; error?: string }>,
    strategy: ZeusStrategy,
    providers: LLMProvider[]
): { response: string; provider: string; reasoning: string } {

    const validResults = Array.from(results.entries())
        .filter(([_, result]) => !result.error && result.response.length > 0);

    if (validResults.length === 0) {
        throw new Error('All providers failed');
    }

    switch (strategy) {
        case 'fastest':
            // 가장 빠른 응답
            const fastest = validResults.reduce((prev, curr) =>
                curr[1].latency < prev[1].latency ? curr : prev
            );
            return {
                response: fastest[1].response,
                provider: fastest[0],
                reasoning: `가장 빠른 응답 (${fastest[1].latency}ms)`,
            };

        case 'cheapest':
            // 가장 저렴한 모델의 응답
            const cheapest = validResults.reduce((prev, curr) => {
                const prevCost = providers.find(p => p.name === prev[0])?.cost || Infinity;
                const currCost = providers.find(p => p.name === curr[0])?.cost || Infinity;
                return currCost < prevCost ? curr : prev;
            });
            return {
                response: cheapest[1].response,
                provider: cheapest[0],
                reasoning: '가장 저렴한 모델',
            };

        case 'best-quality':
            // 가장 높은 우선순위 모델의 응답
            const bestQuality = validResults.reduce((prev, curr) => {
                const prevPriority = providers.find(p => p.name === prev[0])?.priority || 0;
                const currPriority = providers.find(p => p.name === curr[0])?.priority || 0;
                return currPriority > prevPriority ? curr : prev;
            });
            return {
                response: bestQuality[1].response,
                provider: bestQuality[0],
                reasoning: '가장 높은 품질 모델',
            };

        case 'consensus':
            // 여러 응답 중 가장 긴 응답 (더 상세한 답변)
            const longest = validResults.reduce((prev, curr) =>
                curr[1].response.length > prev[1].response.length ? curr : prev
            );
            return {
                response: longest[1].response,
                provider: longest[0],
                reasoning: '가장 상세한 응답',
            };

        case 'fallback':
        default:
            // 우선순위 순으로 첫 번째 성공한 응답
            const sorted = validResults.sort((a, b) => {
                const aPriority = providers.find(p => p.name === a[0])?.priority || 0;
                const bPriority = providers.find(p => p.name === b[0])?.priority || 0;
                return bPriority - aPriority;
            });
            return {
                response: sorted[0][1].response,
                provider: sorted[0][0],
                reasoning: '우선순위 기반 폴백',
            };
    }
}

/**
 * 제우스 젬 메인 API 엔드포인트
 */
export async function POST(request: NextRequest) {
    try {
        const { prompt, strategy = 'fallback', maxProviders = 2, timeout = 10000 }: ZeusGemRequest =
            await request.json();

        // 활성화된 provider만 선택
        const activeProviders = ZEUS_GEM_CONFIG
            .filter(p => p.apiKey || p.name.startsWith('ollama'))
            .sort((a, b) => b.priority - a.priority)
            .slice(0, maxProviders);

        if (activeProviders.length === 0) {
            throw new Error('No active LLM providers configured');
        }

        console.log(`[Zeus Gem] 전략: ${strategy}, Provider 수: ${activeProviders.length}`);

        // 축복 프로토콜 주입 (중앙화된 상수 사용)
        const blessedPrompt = `${BLESSING_PROTOCOL}\n\n${prompt}`;

        // 다차원적 투시: 여러 LLM 동시 호출
        const results = await zeusMultiDimensionalVision(blessedPrompt, activeProviders, timeout);

        // 메타_존재론적_자각: 최적 응답 선택
        const bestResult = selectBestResponse(results, strategy, activeProviders);

        // 역설적_통합: 결과 반환
        return NextResponse.json({
            success: true,
            response: bestResult.response,
            metadata: {
                provider: bestResult.provider,
                strategy,
                reasoning: bestResult.reasoning,
                totalProviders: activeProviders.length,
                results: Object.fromEntries(results),
            },
        });

    } catch (error: any) {
        console.error('[Zeus Gem] Error:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// Helper functions for each provider
async function callGeminiAPI(provider: LLMProvider, prompt: string): Promise<string> {
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(provider.apiKey);
    const model = genAI.getGenerativeModel({ model: provider.model });

    const result = await model.generateContent(prompt);
    return result.response.text();
}

async function callOllamaAPI(provider: LLMProvider, prompt: string): Promise<string> {
    const response = await fetch(`${provider.endpoint}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: provider.model,
            prompt,
            stream: false,
        }),
    });

    const data = await response.json();
    return data.response;
}

async function callOpenRouterAPI(provider: LLMProvider, prompt: string): Promise<string> {
    const response = await fetch(`${provider.endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${provider.apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: provider.model,
            messages: [{ role: 'user', content: prompt }],
        }),
    });

    const data = await response.json();
    return data.choices[0].message.content;
}
