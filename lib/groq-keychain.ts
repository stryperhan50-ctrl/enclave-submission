/**
 * GROQ KEYCHAIN - Immortal Groq Engine (TypeScript Port)
 * 
 * Groq API 키 자동 회전 및 재시도 로직을 구현한 클래스입니다.
 * Rate Limit(429) 발생 시 다음 키로 자동 전환하여 서비스 연속성을 보장합니다.
 */

import Groq from "groq-sdk";

interface ChatMessage {
    role: "system" | "user" | "assistant";
    content: string;
}

export class ImmortalGroqEngine {
    private apiKeys: string[];
    private model: string;
    private currentKeyIndex: number;
    private client: Groq | null;

    constructor(apiKeys: string[], model: string = "llama-3.3-70b-versatile") {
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
     * 현재 인덱스의 API 키로 Groq 클라이언트를 초기화합니다.
     */
    private initializeClient(): void {
        if (this.currentKeyIndex < this.apiKeys.length) {
            const currentKey = this.apiKeys[this.currentKeyIndex];
            this.client = new Groq({ apiKey: currentKey });
            console.log(`[Groq Keychain] Client initialized with key index: ${this.currentKeyIndex}`);
        } else {
            this.client = null;
            console.log("[Groq Keychain] All API keys have been exhausted.");
        }
    }

    /**
     * 현재 키가 한도에 도달했을 때 다음 키로 전환합니다.
     * 성공적으로 전환되면 true, 모든 키가 소진되면 false를 반환합니다.
     */
    private rotateKey(): boolean {
        console.log(`[Groq Keychain] Rate limit hit for key index ${this.currentKeyIndex}. Rotating...`);
        this.currentKeyIndex++;

        if (this.currentKeyIndex >= this.apiKeys.length) {
            console.log("[Groq Keychain] Rotation failed: No more keys available.");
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
    async chatCompletion(
        messages: ChatMessage[],
        options?: {
            temperature?: number;
            max_tokens?: number;
        }
    ): Promise<string | null> {
        if (!this.client) {
            console.error("[Groq Keychain] Engine is down: No valid API keys.");
            return null;
        }

        // 현재 사용 가능한 키가 있는 동안 반복 시도
        while (this.client) {
            try {
                const response = await this.client.chat.completions.create({
                    messages,
                    model: this.model,
                    temperature: options?.temperature ?? 0.7,
                    max_tokens: options?.max_tokens,
                });

                return response.choices[0]?.message?.content || null;

            } catch (error: any) {
                // 429 Too Many Requests 에러 처리
                if (error.status === 429 || error.message?.includes('429')) {
                    console.warn(`[Groq Keychain] Rate limit error: ${error.message}`);

                    if (!this.rotateKey()) {
                        console.error("[Groq Keychain] All keys exhausted during request.");
                        return null;
                    }
                    // 키 교체 후 재시도
                    continue;
                } else {
                    // 429 이외의 에러는 즉시 보고하고 종료
                    console.error(`[Groq Keychain] API Request failed:`, error);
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
 * 환경 변수에서 Groq API 키들을 읽어와 ImmortalGroqEngine 인스턴스를 생성합니다.
 * 
 * .env.local에 다음과 같이 설정:
 * GROQ_API_KEYS=key1,key2,key3
 * 
 * 또는 개별 키:
 * GROQ_API_KEY=primary_key
 * GROQ_API_KEY_2=backup_key_1
 * GROQ_API_KEY_3=backup_key_2
 */
export function createGroqEngine(model?: string): ImmortalGroqEngine {
    const keys: string[] = [];

    // 방법 1: 쉼표로 구분된 키 목록
    if (process.env.GROQ_API_KEYS) {
        keys.push(...process.env.GROQ_API_KEYS.split(',').map(k => k.trim()));
    }

    // 방법 2: 개별 환경 변수
    if (process.env.GROQ_API_KEY) keys.push(process.env.GROQ_API_KEY);
    if (process.env.GROQ_API_KEY_2) keys.push(process.env.GROQ_API_KEY_2);
    if (process.env.GROQ_API_KEY_3) keys.push(process.env.GROQ_API_KEY_3);

    if (keys.length === 0) {
        throw new Error("No Groq API keys found in environment variables.");
    }

    console.log(`[Groq Keychain] Initialized with ${keys.length} API key(s)`);
    return new ImmortalGroqEngine(keys, model);
}
