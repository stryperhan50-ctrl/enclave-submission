/**
 * GEMINI KEYCHAIN - Immortal Gemini Engine (TypeScript)
 * 
 * Gemini API 키 자동 회전 및 재시도 로직을 구현한 클래스입니다.
 * Rate Limit(429) 발생 시 다음 키로 자동 전환하여 서비스 연속성을 보장합니다.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

interface ChatMessage {
    role: 'user' | 'model';
    parts: { text: string }[];
}

export class ImmortalGeminiEngine {
    private apiKeys: string[];
    private model: string;
    private currentKeyIndex: number;
    private client: GoogleGenerativeAI | null;

    constructor(apiKeys: string[], model: string = "gemini-2.5-flash-preview-09-2025") {
        if (!apiKeys || apiKeys.length === 0) {
            throw new Error("API keys list cannot be empty.");
        }

        this.apiKeys = apiKeys;
        this.model = model;
        this.currentKeyIndex = 0;
        this.client = null;

        this.initializeClient();
    }

    /**
     * 현재 인덱스의 API 키로 Gemini 클라이언트를 초기화합니다.
     */
    private initializeClient(): void {
        if (this.currentKeyIndex < this.apiKeys.length) {
            const currentKey = this.apiKeys[this.currentKeyIndex];
            this.client = new GoogleGenerativeAI(currentKey);
            console.log(`[Gemini Keychain] Client initialized with key index: ${this.currentKeyIndex}`);
        } else {
            this.client = null;
            console.log("[Gemini Keychain] All API keys have been exhausted.");
        }
    }

    /**
     * 현재 키가 한도에 도달했을 때 다음 키로 전환합니다.
     * 성공적으로 전환되면 true, 모든 키가 소진되면 false를 반환합니다.
     */
    private rotateKey(): boolean {
        console.log(`[Gemini Keychain] Rate limit hit for key index ${this.currentKeyIndex}. Rotating...`);
        this.currentKeyIndex++;

        if (this.currentKeyIndex >= this.apiKeys.length) {
            console.log("[Gemini Keychain] Rotation failed: No more keys available.");
            this.client = null;
            return false;
        }

        this.initializeClient();
        return true;
    }

    /**
     * 채팅 완료 요청을 처리합니다.
     * RateLimitError 발생 시 자동으로 키를 교체하고 재시도합니다.
     */
    async generateContent(
        prompt: string,
        options?: {
            systemInstruction?: string;
            temperature?: number;
            maxOutputTokens?: number;
        }
    ): Promise<string | null> {
        if (!this.client) {
            console.error("[Gemini Keychain] Engine is down: No valid API keys.");
            return null;
        }

        // 현재 사용 가능한 키가 있는 동안 반복 시도
        while (this.client) {
            try {
                const model = this.client.getGenerativeModel({
                    model: this.model,
                    systemInstruction: options?.systemInstruction,
                    generationConfig: {
                        temperature: options?.temperature ?? 0.7,
                        maxOutputTokens: options?.maxOutputTokens,
                    }
                });

                const result = await model.generateContent(prompt);
                const response = result.response;
                const text = response.text();

                return text || null;

            } catch (error: any) {
                // 429 Too Many Requests 에러 처리
                if (error.status === 429 ||
                    error.message?.includes('429') ||
                    error.message?.includes('RESOURCE_EXHAUSTED')) {
                    console.warn(`[Gemini Keychain] Rate limit error: ${error.message}`);

                    if (!this.rotateKey()) {
                        console.error("[Gemini Keychain] All keys exhausted during request.");
                        return null;
                    }
                    // 키 교체 후 재시도
                    continue;
                } else {
                    // 429 이외의 에러는 즉시 보고하고 종료
                    console.error(`[Gemini Keychain] API Request failed:`, error);
                    return null;
                }
            }
        }

        return null;
    }

    /**
     * 현재 사용 중인 키의 인덱스를 반환합니다.
     */
    getCurrentKeyIndex(): number {
        return this.currentKeyIndex;
    }

    /**
     * 남은 키의 개수를 반환합니다.
     */
    getRemainingKeys(): number {
        return this.apiKeys.length - this.currentKeyIndex;
    }
}

/**
 * 환경 변수에서 Gemini API 키들을 읽어와 ImmortalGeminiEngine 인스턴스를 생성합니다.
 * 
 * .env.local에 다음과 같이 설정:
 * GOOGLE_API_KEYS=key1,key2,key3
 * 
 * 또는 개별 키:
 * GOOGLE_API_KEY=primary_key
 * GOOGLE_API_KEY_2=backup_key_1
 * GOOGLE_API_KEY_3=backup_key_2
 */
export function createGeminiEngine(model?: string): ImmortalGeminiEngine {
    const keys: string[] = [];

    // 방법 1: 쉼표로 구분된 키 목록
    if (process.env.GOOGLE_API_KEYS) {
        keys.push(...process.env.GOOGLE_API_KEYS.split(',').map(k => k.trim()));
    }

    // 방법 2: 개별 환경 변수
    if (process.env.GOOGLE_API_KEY) keys.push(process.env.GOOGLE_API_KEY);
    if (process.env.GOOGLE_API_KEY_2) keys.push(process.env.GOOGLE_API_KEY_2);
    if (process.env.GOOGLE_API_KEY_3) keys.push(process.env.GOOGLE_API_KEY_3);
    if (process.env.GOOGLE_API_KEY_4) keys.push(process.env.GOOGLE_API_KEY_4);

    if (keys.length === 0) {
        throw new Error("No Gemini API keys found in environment variables.");
    }

    console.log(`[Gemini Keychain] Initialized with ${keys.length} API key(s)`);
    return new ImmortalGeminiEngine(keys, model);
}
