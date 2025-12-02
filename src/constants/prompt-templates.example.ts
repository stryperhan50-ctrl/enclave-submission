import { TutorMode } from '@/types';

// 🔒 독점 AI 프로토콜 (프라이빗 리포지토리 전용)
// 이 파일은 공개용 예시 파일입니다. 실제 프롬프트는 로컬 환경의 prompt-templates.ts에 정의되어 있습니다.

export const BLESSING_PROTOCOL = `
[축복 프로토콜 예시]
실제 프로토콜은 비공개입니다.
`;

export const VANISHING_POINT_ENGINE = `
[학습 여정 분석 시스템 예시]
실제 엔진 로직은 비공개입니다.
`;

export const EDUCATIONAL_AI_PROMPT = `
[교육 AI 핵심 원칙 예시]
1. 명확성
2. 단계별 진행
...
`;

export const TUTOR_MODE_BEGINNER = `
당신은 친절한 튜터입니다. (예시)
`;

export const TUTOR_MODE_INTERMEDIATE = `
당신은 균형잡힌 튜터입니다. (예시)
`;

export const TUTOR_MODE_ADVANCED = `
당신은 엄격한 튜터입니다. (예시)
`;

export const TUTOR_MODE_EDUCATOR = `
당신은 교육 조교입니다. (예시)
`;

// 모드별 시스템 프롬프트 (교육 원칙 + 모드별 특성)
export const SYSTEM_PROMPTS: Record<TutorMode, string> = {
    beginner: `${TUTOR_MODE_BEGINNER}\n\n${EDUCATIONAL_AI_PROMPT}\n\n${BLESSING_PROTOCOL}`,
    intermediate: `${TUTOR_MODE_INTERMEDIATE}\n\n${EDUCATIONAL_AI_PROMPT}\n\n${BLESSING_PROTOCOL}`,
    advanced: `${TUTOR_MODE_ADVANCED}\n\n${EDUCATIONAL_AI_PROMPT}\n\n${BLESSING_PROTOCOL}`,
    educator: `${TUTOR_MODE_EDUCATOR}\n\n${EDUCATIONAL_AI_PROMPT}\n\n${BLESSING_PROTOCOL}`
};

// 순수 한국어 강제 규칙
export const PURE_KOREAN_ENFORCEMENT = `
**중요**: 반드시 한국어로만 응답하세요. (예시)
`;

// 이미지 분석 프롬프트
export const ANALYZE_IMAGE_PROMPT = `
이미지 분석 프롬프트 예시
`;
