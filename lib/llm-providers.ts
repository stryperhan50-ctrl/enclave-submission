// LLM Provider 추상화 레이어
export type LLMProvider = 'gemini' | 'openrouter' | 'ollama' | 'huggingface';

interface LLMConfig {
    provider: LLMProvider;
    apiKey?: string;
    model: string;
    baseUrl?: string;
}

export async function generateResponse(
    prompt: string,
    config: LLMConfig
): Promise<string> {
    switch (config.provider) {
        case 'gemini':
            return generateWithGemini(prompt, config);

        case 'openrouter':
            return generateWithOpenRouter(prompt, config);

        case 'ollama':
            return generateWithOllama(prompt, config);

        case 'huggingface':
            return generateWithHuggingFace(prompt, config);

        default:
            throw new Error(`Unsupported provider: ${config.provider}`);
    }
}

// Gemini (현재 사용 중)
async function generateWithGemini(prompt: string, config: LLMConfig): Promise<string> {
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(config.apiKey);
    const model = genAI.getGenerativeModel({ model: config.model });

    const result = await model.generateContent(prompt);
    return result.response.text();
}

// OpenRouter (여러 LLM 통합)
async function generateWithOpenRouter(prompt: string, config: LLMConfig): Promise<string> {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        },
        body: JSON.stringify({
            model: config.model, // 예: "google/gemini-2.5-flash", "meta-llama/llama-3.1-8b-instruct"
            messages: [{ role: "user", content: prompt }],
        }),
    });

    const data = await response.json();
    return data.choices[0].message.content;
}

// Ollama (로컬 LLM)
async function generateWithOllama(prompt: string, config: LLMConfig): Promise<string> {
    const baseUrl = config.baseUrl || "http://localhost:11434";

    const response = await fetch(`${baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: config.model, // 예: "llama3.1:8b", "gemma2:9b"
            prompt: prompt,
            stream: false,
        }),
    });

    const data = await response.json();
    return data.response;
}

// Hugging Face Inference API
async function generateWithHuggingFace(prompt: string, config: LLMConfig): Promise<string> {
    const response = await fetch(
        `https://api-inference.huggingface.co/models/${config.model}`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${config.apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ inputs: prompt }),
        }
    );

    const data = await response.json();
    return data[0].generated_text || data.generated_text;
}

// 사용자 티어별 기본 설정
export function getDefaultLLMConfig(userTier: 'free' | 'premium' | 'custom'): LLMConfig {
    switch (userTier) {
        case 'free':
            // 무료 사용자: Ollama 로컬 또는 HuggingFace 무료
            return {
                provider: 'ollama',
                model: 'llama3.1:8b',
                baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
            };

        case 'premium':
            // 유료 사용자: OpenRouter로 Gemini 사용 (더 저렴)
            return {
                provider: 'openrouter',
                apiKey: process.env.OPENROUTER_API_KEY,
                model: 'google/gemini-2.5-flash',
            };

        case 'custom':
            // 파워유저: 사용자가 직접 설정
            return {
                provider: 'gemini',
                model: 'gemini-2.5-pro',
                // apiKey는 사용자가 제공
            };
    }
}
