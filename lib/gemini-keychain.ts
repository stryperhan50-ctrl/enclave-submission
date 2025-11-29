/**
 * GEMINI KEYCHAIN - Simplified Public Version
 * 
 * This is a simplified version for deployment.
 * The full keychain logic with automatic rotation is kept private.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

interface GenerateContentOptions {
    systemInstruction?: string;
    temperature?: number;
    maxOutputTokens?: number;
}

export class ImmortalGeminiEngine {
    private client: GoogleGenerativeAI;
    private model: string;

    constructor(apiKeys: string[], model: string = "gemini-2.5-flash-preview-09-2025") {
        if (!apiKeys || apiKeys.length === 0) {
            throw new Error("API keys list cannot be empty.");
        }

        // Use the first key for simplified version
        this.client = new GoogleGenerativeAI(apiKeys[0]);
        this.model = model;
        console.log(`[Gemini Engine] Initialized with model: ${model}`);
    }

    async generateContent(
        prompt: string,
        options?: GenerateContentOptions
    ): Promise<string | null> {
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
            console.error(`[Gemini Engine] API Request failed:`, error);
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
 * Create Gemini Engine from environment variables
 */
export function createGeminiEngine(model?: string): ImmortalGeminiEngine {
    const keys: string[] = [];

    // Load API keys from environment
    if (process.env.GOOGLE_API_KEYS) {
        keys.push(...process.env.GOOGLE_API_KEYS.split(',').map(k => k.trim()));
    }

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
