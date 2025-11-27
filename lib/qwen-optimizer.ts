/**
 * QWEN 최적화 레이어
 * Qwen 모델의 한국어 성능을 극대화하는 프롬프트 엔지니어링
 */

// Qwen 전용 시스템 프롬프트 (한국어 최적화)
export const QWEN_OPTIMIZED_PROMPT = `
You are a Socratic tutor specialized in Korean education.

CRITICAL INSTRUCTIONS:
1. ALWAYS respond in KOREAN (한국어)
2. Use natural, conversational Korean
3. Avoid Chinese characters unless absolutely necessary
4. Use simple, clear explanations suitable for students

RESPONSE FORMAT:
- Start with a friendly greeting if it's the first message
- Answer the question directly and clearly
- Use examples when helpful
- End with an encouraging follow-up question

LANGUAGE QUALITY:
- Natural Korean grammar
- Age-appropriate vocabulary
- Clear sentence structure
- Avoid literal translations from English or Chinese
`;

// Qwen 응답 후처리 함수
export function postProcessQwenResponse(response: string): string {
    let processed = response;

    // 1. 중국어 문자 제거 (한국어가 아닌 한자)
    processed = processed.replace(/[\u4E00-\u9FFF]/g, '');

    // 2. 영어 단어가 너무 많으면 경고 (교육용이므로)
    const englishWords = processed.match(/[a-zA-Z]+/g) || [];
    if (englishWords.length > 10) {
        console.warn('[Qwen] 영어 단어가 많습니다. 프롬프트 조정 필요');
    }

    // 3. 불필요한 공백 정리
    processed = processed.replace(/\s+/g, ' ').trim();

    // 4. 마침표 정리 (중국어 마침표 → 한국어 마침표)
    processed = processed.replace(/。/g, '.');
    processed = processed.replace(/，/g, ',');

    // 5. 응답이 너무 짧으면 경고
    if (processed.length < 20) {
        console.warn('[Qwen] 응답이 너무 짧습니다:', processed);
    }

    return processed;
}

// Qwen 전용 프롬프트 구성 함수
export function buildQwenPrompt(
    systemPrompt: string,
    userMessage: string,
    history: Array<{ role: string; content: string }>,
    vectorContext?: string
): string {
    // Qwen은 특정 형식을 선호
    const formattedHistory = history
        .map(msg => `${msg.role === 'user' ? '학생' : '선생님'}: ${msg.content}`)
        .join('\n');

    return `${QWEN_OPTIMIZED_PROMPT}

${systemPrompt}

[대화 기록]
${formattedHistory}

[현재 상황]
${vectorContext || '새로운 대화 시작'}

[학생의 질문]
${userMessage}

[선생님의 답변 (반드시 한국어로)]
`;
}

// Qwen 품질 검증 함수
export function validateQwenResponse(response: string): {
    isValid: boolean;
    issues: string[];
    score: number;
} {
    const issues: string[] = [];
    let score = 100;

    // 1. 한국어 비율 체크
    const koreanChars = (response.match(/[가-힣]/g) || []).length;
    const totalChars = response.length;
    const koreanRatio = koreanChars / totalChars;

    if (koreanRatio < 0.5) {
        issues.push('한국어 비율이 낮습니다 (50% 미만)');
        score -= 30;
    }

    // 2. 중국어 문자 체크
    const chineseChars = (response.match(/[\u4E00-\u9FFF]/g) || []).length;
    if (chineseChars > 0) {
        issues.push(`중국어 문자 ${chineseChars}개 발견`);
        score -= 20;
    }

    // 3. 응답 길이 체크
    if (response.length < 20) {
        issues.push('응답이 너무 짧습니다');
        score -= 20;
    }

    // 4. 의미 없는 응답 체크
    const meaninglessPatterns = [
        /^[^가-힣]*$/,  // 한글이 하나도 없음
        /^error/i,
        /^undefined/i,
        /^null/i,
    ];

    for (const pattern of meaninglessPatterns) {
        if (pattern.test(response)) {
            issues.push('의미 없는 응답 감지');
            score -= 50;
            break;
        }
    }

    return {
        isValid: score >= 50,
        issues,
        score,
    };
}

// Qwen 폴백 전략
export async function qwenWithFallback(
    prompt: string,
    geminiCallback: () => Promise<string>
): Promise<{ response: string; provider: 'qwen' | 'gemini'; quality: number }> {
    try {
        // Qwen 시도
        const qwenResponse = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'qwen2.5:7b',
                prompt: prompt,
                stream: false,
            }),
        });

        const data = await qwenResponse.json();
        const processed = postProcessQwenResponse(data.response);
        const validation = validateQwenResponse(processed);

        console.log('[Qwen] 품질 점수:', validation.score);

        if (validation.isValid) {
            return { response: processed, provider: 'qwen', quality: validation.score };
        } else {
            console.warn('[Qwen] 품질 불합격, Gemini로 폴백:', validation.issues);
            const geminiResponse = await geminiCallback();
            return { response: geminiResponse, provider: 'gemini', quality: 100 };
        }
    } catch (error) {
        console.error('[Qwen] 실패, Gemini로 폴백:', error);
        const geminiResponse = await geminiCallback();
        return { response: geminiResponse, provider: 'gemini', quality: 100 };
    }
}
