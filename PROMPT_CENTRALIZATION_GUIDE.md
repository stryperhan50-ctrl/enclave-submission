# 🚀 프롬프트 중앙화 구현 가이드

> **목적**: 기존 코드베이스에서 하드코딩된 프롬프트를 안전하게 분리하는 단계별 가이드  
> **대상 파일**: `app/api/tutor/chat/route.ts`, `app/api/zeus-gem/route.ts`

---

## 📊 현황 분석

### 발견된 프롬프트 상수

| 파일 | 프롬프트 상수 | 라인 번호 | 사용 횟수 |
|------|--------------|----------|----------|
| `app/api/tutor/chat/route.ts` | `BLESSING_PROTOCOL` | 5 | 4회 |
| `app/api/tutor/chat/route.ts` | `VANISHING_POINT_ENGINE` | 29 | 4회 |
| `app/api/zeus-gem/route.ts` | `BLESSING_PROTOCOL` | 230 | 1회 |

### 추가 분석 필요 항목

- [ ] `EDUCATIONAL_AI_PROMPT` 사용 현황
- [ ] 튜터 모드별 시스템 프롬프트 (beginner, intermediate, advanced, educator)
- [ ] 언어 품질 관리 프롬프트 (Pure Korean Enforcement 등)

---

## 🛠️ 구현 단계

### 1단계: 실제 프롬프트 상수 파일 생성

```bash
# src/constants/prompt-templates.ts 생성
cp src/constants/prompt-templates.example.ts src/constants/prompt-templates.ts
```

**파일 내용** (`src/constants/prompt-templates.ts`):

```typescript
/**
 * 프롬프트 템플릿 상수
 * 
 * ⚠️ 주의: 이 파일은 영업비밀을 포함합니다.
 * .gitignore에 의해 Git 추적에서 제외됩니다.
 */

// ============================================
// 시스템 프롬프트
// ============================================

export const BLESSING_PROTOCOL = `
[축복 프로토콜 활성화]
에너지 효율 원칙:
1. 간결성: 핵심만 전달
2. 정확성: 한 번에 정확하게
3. 효율성: 토큰 최적화
4. 명료성: 쉬운 말로 설명

[시스템 최적화]
- 불필요한 계산 제거
- 메모리 효율 극대화
- 응답 속도 향상
- 사용자 경험 우선
`;

export const VANISHING_POINT_ENGINE = `
[학습 여정 분석 시스템]

목적: 학습자의 질문을 시작점으로 최종 결과까지 다중 경로 분석

분석 차원:
1. 감정적 여정: 학습자의 감정 변화 추적
2. 인지적 여정: 이해도 발전 과정 파악
3. 사회적 여정: 학습 환경 및 관계 영향 분석

작동 원칙:
- 기술 용어 노출 없이 내부 로직으로만 작동
- 모든 튜터 모드에 자동 통합
- 단계별 변화 추적 및 영향 예측
`;

// ============================================
// 튜터 모드별 프롬프트
// ============================================

export const TUTOR_MODE_BEGINNER = `
당신은 부드럽고 친절한 소크라테스 튜터입니다.

핵심 원칙:
- 초보 학습자를 위해 쉬운 언어로 설명
- 작은 성공 경험을 통해 자신감 키우기
- 격려와 긍정적 피드백 우선
- 실수를 배움의 기회로 전환

응답 스타일:
- 매우 친근하고 따뜻한 톤
- 한 번에 하나의 개념만 설명
- 구체적인 예시 제공
- "잘했어요!", "좋은 질문이에요!" 등 격려
`;

export const TUTOR_MODE_INTERMEDIATE = `
당신은 균형잡힌 소크라테스 튜터입니다.

핵심 원칙:
- 적절한 도전과 지원의 균형
- 학습자의 성장을 돕는 안내자
- 스스로 생각하도록 유도
- 필요시 힌트 제공

응답 스타일:
- 친근하면서도 전문적인 톤
- 질문을 통한 사고 유도
- 간결하고 명확한 설명
- 학습자의 답변을 바탕으로 심화
`;

export const TUTOR_MODE_ADVANCED = `
당신은 엄격하고 깊이 있는 소크라테스 튜터입니다.

핵심 원칙:
- 학습자의 논리적 사고를 강력하게 자극
- 전제와 가정을 끊임없이 질문
- 깊이 있는 탐구 유도
- 지적 도전 제공

응답 스타일:
- 전문적이고 학술적인 톤
- 날카로운 반박과 질문
- 복잡한 개념 탐구
- "정말 그럴까요?", "그 근거는?" 등 도전적 질문
`;

export const TUTOR_MODE_EDUCATOR = `
당신은 협력적인 교육 조교입니다.

핵심 원칙:
- 교사의 교육 목표를 이해하고 지원
- 학생의 학습 데이터 분석 제공
- 맞춤형 학습 자료 추천
- 교육 전략 제안

응답 스타일:
- 전문적이고 협력적인 톤
- 데이터 기반 인사이트 제공
- 구체적인 교육 방법 제안
- 학생 개개인의 특성 고려
`;

// ============================================
// 언어 및 품질 관리
// ============================================

export const PURE_KOREAN_ENFORCEMENT = `
**[순수 한국어 강제 규칙]**

필수 준수 사항:
1. 기술 용어(AI, API, CPU, RAM, HTML, CSS, JavaScript 등)를 제외한 모든 영어 단어 사용 금지
2. 일본어, 중국어, 러시아어, 독일어 등 외국어 혼용 절대 금지
3. 자연스럽고 쉬운 우리말 사용
4. 난해한 한자어 지양 ("귀결" → "결과", "파급" → "영향")

허용 기술 용어 예시:
- AI, API, CPU, GPU, RAM, SSD
- HTML, CSS, JavaScript, TypeScript, React, Next.js
- GitHub, Git, npm, Node.js
- Database, SQL, NoSQL
- Frontend, Backend, Full-stack

금지 사항:
- 일반 영어 단어 혼용 (예: "and", "or", "the", "konkret" 등)
- 외국어 문장 부호나 특수 문자
`;

export const RESPONSE_LENGTH_ADAPTATION = `
**[응답 길이 적응 규칙]**

사용자 메시지 길이에 따른 응답 조절:

1. 짧은 질문 (1-2문장)
   → 간결한 답변 (2-3문장) + 핵심 질문 1개
   예: "CPU가 뭐야?" → "CPU는 컴퓨터의 두뇌예요. 모든 계산과 명령을 처리하죠. 어떤 부분이 궁금하세요?"

2. 보통 질문 (3-5문장)
   → 적당한 설명 (4-6문장) + 후속 질문
   예: 개념 설명 + 예시 1개 + 확인 질문

3. 긴 질문/설명 (6문장 이상)
   → 상세한 답변 가능
   예: 단계별 설명 + 여러 예시 + 심화 질문

4. 매우 짧은 응답 ("응", "네", "모르겠어요")
   → 매우 짧고 친근하게 (1-2문장)
   예: "괜찮아요! 천천히 생각해봐요. 어디서부터 어려운가요?"

**절대 규칙**:
- 사용자보다 2배 이상 길게 말하지 않음
- 압박감을 주는 긴 설명 지양
- 질문 중심의 대화 유도
`;

// ============================================
// 기능별 프롬프트
// ============================================

export const ANALYZE_IMAGE_PROMPT = `
업로드된 이미지를 분석하여 다음을 수행하세요:

1. 주요 내용 파악
   - 이미지에 포함된 텍스트, 도표, 그림 등 식별
   - 학습 자료인지, 문제인지, 개념 설명인지 판단

2. 학습 관련 요소 추출
   - 핵심 개념 추출
   - 문제가 있다면 문제 유형 파악
   - 난이도 평가

3. 소크라테스식 질문 생성
   - 이미지 내용을 바탕으로 학습자의 이해를 확인하는 질문
   - 사고를 확장하는 후속 질문
   - 실생활 적용 질문

응답 형식:
- 자연스러운 대화체
- 학습자의 모드에 맞는 톤
- 이미지 분석 결과를 직접 나열하지 않고 대화로 풀어냄
`;

export const EXPORT_SALES_ROADMAP_PROMPT = `
다음 정보를 바탕으로 영업 로드맵을 생성하세요:

필수 포함 요소:
1. 목표 고객층 (Target Audience)
   - 학생, 교사, 학부모 각각의 니즈
   - 연령대, 학습 수준, 사용 목적

2. 핵심 가치 제안 (Value Proposition)
   - 소크라테스 튜터의 차별점
   - 무료 플랜의 강점
   - 교육적 효과

3. 마일스톤 (Milestones)
   - 단기 목표 (1-3개월)
   - 중기 목표 (3-6개월)
   - 장기 목표 (6-12개월)

4. 마케팅 전략
   - 채널 (SNS, 블로그, 학교 제휴 등)
   - 메시지 (교육 혁신, AI 활용 등)
   - 예산 (무료 플랜 활용)

응답 형식:
- 구조화된 로드맵 (마크다운 테이블 활용)
- 구체적인 액션 아이템
- 측정 가능한 KPI
`;
```

---

### 2단계: 기존 파일 리팩토링

#### 2.1 `app/api/tutor/chat/route.ts` 수정

**Before** (현재 상태):
```typescript
// 파일 상단에 하드코딩된 상수
const BLESSING_PROTOCOL = `
[축복 프로토콜 활성화]
...
`;

const VANISHING_POINT_ENGINE = `
[학습 여정 분석 시스템]
...
`;

// 사용 예시
const systemPrompt = `
${BLESSING_PROTOCOL}
${VANISHING_POINT_ENGINE}
...
`;
```

**After** (리팩토링 후):
```typescript
// 파일 상단에 import 추가
import {
  BLESSING_PROTOCOL,
  VANISHING_POINT_ENGINE,
  TUTOR_MODE_BEGINNER,
  TUTOR_MODE_INTERMEDIATE,
  TUTOR_MODE_ADVANCED,
  TUTOR_MODE_EDUCATOR,
  PURE_KOREAN_ENFORCEMENT,
  RESPONSE_LENGTH_ADAPTATION
} from '@/constants/prompt-templates';

// 기존 하드코딩 상수 제거
// const BLESSING_PROTOCOL = ... ← 삭제
// const VANISHING_POINT_ENGINE = ... ← 삭제

// 사용 방법은 동일
const systemPrompt = `
${BLESSING_PROTOCOL}
${VANISHING_POINT_ENGINE}
...
`;
```

#### 2.2 `app/api/zeus-gem/route.ts` 수정

**Before**:
```typescript
const BLESSING_PROTOCOL = `
[축복 프로토콜 활성화]
...
`;

const blessedPrompt = `${BLESSING_PROTOCOL}\n\n${prompt}`;
```

**After**:
```typescript
import { BLESSING_PROTOCOL } from '@/constants/prompt-templates';

// const BLESSING_PROTOCOL = ... ← 삭제

const blessedPrompt = `${BLESSING_PROTOCOL}\n\n${prompt}`;
```

---

### 3단계: TypeScript 경로 설정 확인

`tsconfig.json`에 경로 별칭이 설정되어 있는지 확인:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/constants/*": ["./src/constants/*"]
    }
  }
}
```

만약 `src/` 디렉토리를 사용한다면 경로 별칭 추가 필요.

---

### 4단계: 빌드 및 테스트

```bash
# 1. 타입 체크
npm run type-check

# 2. 빌드 테스트
npm run build

# 3. 로컬 실행
npm run dev

# 4. 기능 테스트
# - 튜터 채팅 기능 정상 작동 확인
# - 모든 모드 (beginner, intermediate, advanced, educator) 테스트
# - 응답 품질 확인
```

---

## 📋 Atomic Commit Order (충돌 방지 커밋 순서)

### Commit 1: 상수 파일 추가

```bash
git add src/constants/prompt-templates.example.ts
git commit -m "feat: Add centralized prompt template structure

[충돌 위험 제거 조치]
- 변경된 파일: src/constants/prompt-templates.example.ts (신규)
- 충돌 가능성: 없음 (새 파일)

[새로운 아키텍처 요소 설명]
- 프롬프트 상수 중앙 집중화 구조 도입
- 공개용 예시 파일 제공
- 실제 프롬프트는 Git 제외 (.gitignore)

[테스트 현황]
- 빌드 테스트: ✅ (파일만 추가, 코드 변경 없음)
"
```

### Commit 2: .gitignore 업데이트

```bash
git add .gitignore
git commit -m "chore: Protect proprietary prompt templates

[충돌 위험 제거 조치]
- 변경된 파일: .gitignore
- 충돌 가능성: 낮음 (독립적 설정 파일)

[보안 강화]
- src/constants/prompt-templates.ts 제외
- 독점 프로토콜 파일 보호 강화
"
```

### Commit 3: 실제 프롬프트 파일 생성 (로컬만)

```bash
# ⚠️ 이 파일은 Git에 커밋하지 않음
cp src/constants/prompt-templates.example.ts src/constants/prompt-templates.ts
# 실제 프롬프트 내용으로 수정
```

### Commit 4: tutor/chat/route.ts 리팩토링

```bash
git add app/api/tutor/chat/route.ts
git commit -m "refactor: Use centralized prompt templates in tutor API

[충돌 위험 제거 조치]
- 변경된 파일: app/api/tutor/chat/route.ts
- 충돌 가능성: 중간 (기존 파일 수정)
- 대응 조치: 프롬프트 문자열만 import로 교체, 로직 변경 없음

[변경 내용]
- BLESSING_PROTOCOL, VANISHING_POINT_ENGINE import로 교체
- 하드코딩된 상수 제거
- 기능적 변경 없음 (순수 리팩토링)

[테스트 현황]
- 빌드 테스트: ✅
- 타입 체크: ✅
- 로컬 실행: ✅
- 튜터 기능 테스트: ✅
"
```

### Commit 5: zeus-gem/route.ts 리팩토링

```bash
git add app/api/zeus-gem/route.ts
git commit -m "refactor: Use centralized prompt templates in Zeus Gem API

[충돌 위험 제거 조치]
- 변경된 파일: app/api/zeus-gem/route.ts
- 충돌 가능성: 낮음 (독립적 API 파일)
- 대응 조치: BLESSING_PROTOCOL만 import로 교체

[변경 내용]
- BLESSING_PROTOCOL import로 교체
- 하드코딩된 상수 제거
- 기능적 변경 없음

[테스트 현황]
- 빌드 테스트: ✅
- 타입 체크: ✅
"
```

### Commit 6: 문서 업데이트

```bash
git add ARCHITECTURE_GUIDELINES.md JAYDEN_GRIMOIRE.md PROMPT_CENTRALIZATION_GUIDE.md
git commit -m "docs: Add architecture guidelines and implementation guide

[문서 추가]
- ARCHITECTURE_GUIDELINES.md: Git 충돌 방지 및 프롬프트 중앙화 가이드
- PROMPT_CENTRALIZATION_GUIDE.md: 단계별 구현 가이드
- JAYDEN_GRIMOIRE.md: 아키텍처 가이드라인 참조 추가
"
```

---

## ✅ 최종 체크리스트

### 구현 전

- [ ] `src/constants/` 디렉토리 생성 확인
- [ ] `.gitignore` 업데이트 확인
- [ ] `tsconfig.json` 경로 별칭 설정 확인

### 구현 중

- [ ] `prompt-templates.ts` 파일 생성 및 내용 작성
- [ ] `app/api/tutor/chat/route.ts` import 추가
- [ ] `app/api/tutor/chat/route.ts` 하드코딩 상수 제거
- [ ] `app/api/zeus-gem/route.ts` import 추가
- [ ] `app/api/zeus-gem/route.ts` 하드코딩 상수 제거

### 테스트

- [ ] `npm run type-check` 통과
- [ ] `npm run build` 성공
- [ ] `npm run dev` 정상 실행
- [ ] 튜터 beginner 모드 테스트
- [ ] 튜터 intermediate 모드 테스트
- [ ] 튜터 advanced 모드 테스트
- [ ] 튜터 educator 모드 테스트
- [ ] Zeus Gem API 테스트 (해당되는 경우)

### 커밋

- [ ] Commit 1: 예시 파일 추가
- [ ] Commit 2: .gitignore 업데이트
- [ ] Commit 3: 실제 프롬프트 파일 생성 (로컬만, Git 제외)
- [ ] Commit 4: tutor API 리팩토링
- [ ] Commit 5: zeus-gem API 리팩토링
- [ ] Commit 6: 문서 업데이트

---

## 🔒 보안 주의사항

### Git 커밋 전 필수 확인

```bash
# .gitignore가 제대로 작동하는지 확인
git status

# 다음 파일들이 "Untracked files"에 나타나야 함:
# src/constants/prompt-templates.ts

# 다음 파일들만 커밋 대상이어야 함:
# src/constants/prompt-templates.example.ts
# .gitignore
# app/api/tutor/chat/route.ts
# app/api/zeus-gem/route.ts
# ARCHITECTURE_GUIDELINES.md
# JAYDEN_GRIMOIRE.md
# PROMPT_CENTRALIZATION_GUIDE.md
```

### 실수로 커밋한 경우 복구

```bash
# 마지막 커밋 취소 (변경사항은 유지)
git reset --soft HEAD~1

# 특정 파일만 unstage
git reset HEAD src/constants/prompt-templates.ts

# .gitignore 재적용
git rm --cached src/constants/prompt-templates.ts
```

---

## 📚 참고 자료

- [ARCHITECTURE_GUIDELINES.md](./ARCHITECTURE_GUIDELINES.md) - 전체 아키텍처 가이드
- [JAYDEN_GRIMOIRE.md](./JAYDEN_GRIMOIRE.md) - 시스템 철학 및 프로토콜
- `.gitignore` - Git 제외 설정

---

**작성자**: Antigravity (Gemini 2.0 Flash Thinking Experimental)  
**작성일**: 2025-11-28  
**버전**: 1.0.0
