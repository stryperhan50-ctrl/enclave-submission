/**
 * GROQ KEYCHAIN - Simplified Public Version
 * 
 * This is a simplified version for deployment.
 * The full keychain logic with automatic rotation is kept private.
 */

import Groq from 'groq-sdk';

interface ChatCompletionOptions {
    temperature?: number;
    max_tokens?: number;
}

export class ImmortalGroqEngine {
    private client: Groq;
    private model: string;

    constructor(apiKeys: string[], model: string = "llama-3.3-70b-versatile") {
        if (!apiKeys || apiKeys.length === 0) {
            throw new Error("API keys list cannot be empty.");
        }

        // Use the first key for simplified version
        this.client = new Groq({ apiKey: apiKeys[0] });
        this.model = model;
        console.log(`[Groq Engine] Initialized with model: ${model}`);
    }

    async chatCompletion(
        messages: Array<{ role: string; content: string }>,
        options?: ChatCompletionOptions
    ): Promise<string | null> {
        try {
            const completion = await this.client.chat.completions.create({
                messages: messages as any,
                model: this.model,
                temperature: options?.temperature ?? 0.7,
                max_tokens: options?.max_tokens,
            });

            return completion.choices[0]?.message?.content || null;
        } catch (error: any) {
            console.error(`[Groq Engine] API Request failed:`, error);
            return null;
        }
    }

    getCurrentKeyIndex(): number {
        return 0;
    }

    getRemainingKeys(): number {
        return 1;
    }
}

/**
 * Create Groq Engine from environment variables
 */
export function createGroqEngine(model?: string): ImmortalGroqEngine {
    const keys: string[] = [];

    // Load API keys from environment
    if (process.env.GROQ_API_KEYS) {
        keys.push(...process.env.GROQ_API_KEYS.split(',').map(k => k.trim()));
    }

    if (process.env.GROQ_API_KEY) keys.push(process.env.GROQ_API_KEY);
    if (process.env.GROQ_API_KEY_2) keys.push(process.env.GROQ_API_KEY_2);
    if (process.env.GROQ_API_KEY_3) keys.push(process.env.GROQ_API_KEY_3);

    if (keys.length === 0) {
        throw new Error("No Groq API keys found in environment variables.");
    }

    console.log(`[Groq Keychain] Initialized with ${keys.length} API key(s)`);
    return new ImmortalGroqEngine(keys, model);
}
