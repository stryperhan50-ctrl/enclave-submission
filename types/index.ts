// 튜터 모드
export type TutorMode = 'beginner' | 'intermediate' | 'advanced' | 'educator';

// 벡터 메트릭스
export interface VectorMetrics {
    cognitiveLoad: number;  // 0-1: 인지 부하
    emotion: number;        // 0-1: 감정 (부정-긍정)
    understanding: number;  // 0-1: 이해도
    engagement: number;     // 0-1: 참여도
}

// 메시지
export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    vector?: VectorMetrics;
}

// 학습자 프로필
export interface LearnerProfile {
    id: string;
    name: string;
    preferredMode: TutorMode;
    learningStyle: 'visual' | 'auditory' | 'kinesthetic';
    createdAt: Date;
}

// 학습 세션
export interface LearningSession {
    id: string;
    learnerId: string;
    mode: TutorMode;
    topic?: string;
    startedAt: Date;
    endedAt?: Date;
    durationMinutes?: number;
    messageCount: number;
    messages: Message[];
}

// 진행도
export interface LearningProgress {
    id: string;
    learnerId: string;
    sessionId: string;
    topic: string;
    understandingScore: number;
    engagementScore: number;
    notes?: string;
    createdAt: Date;
}

// API 응답
export interface ChatResponse {
    response: string;
    vectors: VectorMetrics;
}

// API 요청
export interface ChatRequest {
    mode: TutorMode;
    message: string;
    history: Message[];
    vectors: VectorMetrics;
}
