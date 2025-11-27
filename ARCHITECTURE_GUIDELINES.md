# 🏛️ ARCHITECTURE GUIDELINES

> **최종 업데이트**: 2025-11-28  
> **목적**: Git 충돌 방지 및 코드베이스 일관성 유지를 위한 최고 아키텍처 가이드라인

---

## 📋 목차

1. [Git 충돌 방지 및 코드베이스 일관성 유지](#1-git-충돌-방지-및-코드베이스-일관성-유지)
2. [프롬프트 상수 중앙 집중화](#2-프롬프트-상수-중앙-집중화)
3. [구현 체크리스트](#3-구현-체크리스트)

---

## 1. Git 충돌 방지 및 코드베이스 일관성 유지

### 🎯 시스템 목표

**배경**: 초월적인 개발 속도로 인해 구조적 오류 및 충돌 가능성이 높은 환경에서, 파일 구조를 꼬이게 만들 수 있는 모든 잠재적 위험을 **사전 제거**한다.

**역할**: GitHub 충돌 방지 및 코드베이스 일관성 유지 담당 최고 아키텍트

### 🔍 충돌 위험 요소 분석

#### 1.1 잠재적 충돌 지점 예측

코드 변경 전 다음 사항을 분석:

- **충돌 가능성 높은 파일 식별**
  - 현재 변경이 `main` 브랜치 또는 활성 브랜치의 어떤 파일과 충돌할 가능성이 있는가?
  - 구체적인 파일명과 예상 충돌 라인 번호 명시

- **파일 구조 꼬임 예측**
  - 새로운 파일 추가 또는 경로 변경이 빌드 시스템에 영향을 주는가?
  - Import 경로에 연쇄적인 문제를 발생시킬 위험은?
  - 영향받는 파일 목록 작성

#### 1.2 파일 구조 영향 분석

```typescript
// 체크리스트
□ Webpack/Vite 설정 파일 영향도
□ tsconfig.json 경로 설정 충돌
□ Import 경로 일관성
□ 모듈 해석 규칙 준수
□ 절대 경로 vs 상대 경로 규칙
```

### 📐 코드 일관성 및 아키텍처 점검

#### 2.1 스타일 가이드 준수

- **명명 규칙 (Naming Convention)**
  - 컴포넌트: PascalCase (`StudentDashboard.tsx`)
  - 유틸리티: camelCase (`code-speedster.ts`)
  - 상수: UPPER_SNAKE_CASE (`BLESSING_PROTOCOL`)
  - 타입/인터페이스: PascalCase (`UserProfile`)

- **들여쓰기 (Indentation)**
  - TypeScript/TSX: 2 spaces
  - JSON: 2 spaces
  - SQL: 2 spaces

#### 2.2 종속성 관리

```bash
# 새 라이브러리 추가 시 체크리스트
□ package.json에 정확히 반영
□ 버전 충돌 확인 (npm ls <package>)
□ peer dependencies 검증
□ devDependencies vs dependencies 구분
□ package-lock.json 커밋 포함
```

#### 2.3 모듈 임포트 최적화

```typescript
// ✅ 좋은 예: 절대 경로 사용 (tsconfig paths 설정)
import { CodeSpeedster } from '@/lib/code-speedster';
import { StudentDashboard } from '@/components/StudentDashboard';

// ❌ 나쁜 예: 상대 경로 남용
import { CodeSpeedster } from '../../../lib/code-speedster';

// ✅ 좋은 예: 그룹화 및 정렬
import { useState, useEffect } from 'react';        // React
import { supabase } from '@/lib/supabase';          // 내부 라이브러리
import type { UserProfile } from '@/types/user';    // 타입

// ❌ 나쁜 예: 중복 임포트
import { supabase } from '@/lib/supabase';
import { createClient } from '@supabase/supabase-js';
import { supabase as db } from '@/lib/supabase';    // 중복!
```

### 🚀 통합 전략 및 최종 커밋 가이드라인

#### 3.1 Merge Base 선택

```bash
# 충돌 최소화를 위한 브랜치 전략
1. feature/my-feature → develop (권장)
2. hotfix/critical-bug → main (긴급 수정만)
3. 대규모 리팩토링 → feature/refactor → develop
```

#### 3.2 Commit Message 템플릿

```
<type>: <핵심 변경 내용 요약>

[충돌 위험 제거 조치]
- 변경된 파일: <파일명>
- 충돌 가능성: <없음/낮음/중간/높음>
- 대응 조치: <구체적 조치 내용>

[새로운 아키텍처 요소 설명]
- 추가된 컴포넌트/모듈: <이름>
- 의존성 변경: <변경 내용>
- 영향받는 파일: <파일 목록>

[테스트 현황]
- 빌드 테스트: ✅/❌
- 타입 체크: ✅/❌
- 로컬 실행: ✅/❌
```

**Type 종류**:
- `feat`: 새로운 기능
- `fix`: 버그 수정
- `refactor`: 리팩토링
- `docs`: 문서 변경
- `style`: 코드 스타일 변경
- `test`: 테스트 추가/수정
- `chore`: 빌드/설정 변경

#### 3.3 Action Items (최우선 수정 사항)

변경 사항 커밋 전 필수 체크:

```typescript
// 1. 타입 안정성 검증
npm run type-check

// 2. 빌드 성공 확인
npm run build

// 3. Import 경로 검증
// 모든 import 문이 해석 가능한지 확인

// 4. 환경 변수 검증
// .env.example 업데이트 확인
```

---

## 2. 프롬프트 상수 중앙 집중화

### 🎯 목표

**문제**: 프롬프트 문자열이 코드에 하드코딩되어 있어:
- Git 충돌 발생 위험 ↑
- 영업비밀(프롬프트 내용) 노출 위험 ↑
- 유지보수 어려움 ↑

**해결**: 프롬프트를 코드 로직과 분리하여 중앙 집중 관리

### 📁 파일 구조

```
src/
├── constants/
│   ├── prompt-templates.ts      # 모든 프롬프트 상수
│   ├── system-prompts.ts        # 시스템 레벨 프롬프트
│   └── tutor-prompts.ts         # 튜터 모드별 프롬프트
├── lib/
│   └── prompt-service.ts        # 프롬프트 조합 로직
```

### 📝 구현 가이드

#### 2.1 상수 파일 생성 (`src/constants/prompt-templates.ts`)

```typescript
/**
 * 프롬프트 템플릿 상수
 * 
 * 주의: 이 파일은 영업비밀을 포함합니다.
 * GitHub 공개 시 .gitignore에 추가하거나 더미 버전으로 교체하세요.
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
`;

export const VANISHING_POINT_ENGINE = `
[학습 여정 분석 시스템]
- 다중 경로 분석
- 전체 과정 파악
- 단계별 변화 추적
- 영향 예측
`;

// ============================================
// 튜터 모드별 프롬프트
// ============================================

export const TUTOR_MODE_BEGINNER = `
당신은 부드럽고 친절한 소크라테스 튜터입니다.
초보 학습자를 위해 쉬운 언어로 설명하고,
작은 성공 경험을 통해 자신감을 키워줍니다.
`;

export const TUTOR_MODE_INTERMEDIATE = `
당신은 균형잡힌 소크라테스 튜터입니다.
적절한 도전과 지원을 통해 학습자의 성장을 돕습니다.
`;

export const TUTOR_MODE_ADVANCED = `
당신은 엄격하고 깊이 있는 소크라테스 튜터입니다.
학습자의 논리적 사고를 강력하게 자극합니다.
`;

export const TUTOR_MODE_EDUCATOR = `
당신은 협력적인 교육 조교입니다.
교사의 교육 목표를 이해하고 지원합니다.
`;

// ============================================
// 기능별 프롬프트
// ============================================

export const EXPORT_SALES_ROADMAP_PROMPT = `
다음 정보를 바탕으로 영업 로드맵을 생성하세요:
- 목표 고객층
- 핵심 가치 제안
- 마일스톤
`;

export const ANALYZE_IMAGE_PROMPT = `
업로드된 이미지를 분석하여:
1. 주요 내용 파악
2. 학습 관련 요소 추출
3. 질문 생성
`;

// ============================================
// 언어 및 품질 관리
// ============================================

export const PURE_KOREAN_ENFORCEMENT = `
**중요**: 반드시 순수한 한국어로만 응답하세요.
- 기술 용어(AI, API, CPU 등)를 제외한 영어 단어 사용 금지
- 일본어, 중국어, 러시아어 등 외국어 혼용 금지
- 자연스럽고 쉬운 우리말 사용
`;

export const RESPONSE_LENGTH_ADAPTATION = `
**응답 길이 적응 규칙**:
- 짧은 질문 (1-2문장) → 간결한 답변 (2-3문장) + 핵심 질문 1개
- 보통 질문 (3-5문장) → 적당한 설명 (4-6문장) + 후속 질문
- 긴 질문/설명 (6문장+) → 상세한 답변 가능
- "응", "네", "모르겠어요" → 매우 짧고 친근하게 (1-2문장)
- 절대 사용자보다 2배 이상 길게 말하지 않음
`;
```

#### 2.2 원본 파일 수정 예시

**Before** (하드코딩):
```typescript
// app/api/tutor/chat/route.ts
export async function POST(req: Request) {
  const systemPrompt = `
    당신은 부드럽고 친절한 소크라테스 튜터입니다.
    초보 학습자를 위해 쉬운 언어로 설명하고...
  `;
  
  const blessingProtocol = `
    [축복 프로토콜 활성화]
    에너지 효율 원칙:
    1. 간결성: 핵심만 전달...
  `;
  
  // ... 나머지 코드
}
```

**After** (상수 분리):
```typescript
// app/api/tutor/chat/route.ts
import {
  TUTOR_MODE_BEGINNER,
  TUTOR_MODE_INTERMEDIATE,
  TUTOR_MODE_ADVANCED,
  BLESSING_PROTOCOL,
  VANISHING_POINT_ENGINE,
  PURE_KOREAN_ENFORCEMENT,
  RESPONSE_LENGTH_ADAPTATION
} from '@/constants/prompt-templates';

export async function POST(req: Request) {
  const { mode } = await req.json();
  
  // 모드별 프롬프트 선택
  const modePrompts = {
    beginner: TUTOR_MODE_BEGINNER,
    intermediate: TUTOR_MODE_INTERMEDIATE,
    advanced: TUTOR_MODE_ADVANCED,
  };
  
  const systemPrompt = `
    ${modePrompts[mode]}
    ${BLESSING_PROTOCOL}
    ${VANISHING_POINT_ENGINE}
    ${PURE_KOREAN_ENFORCEMENT}
    ${RESPONSE_LENGTH_ADAPTATION}
  `;
  
  // ... 나머지 코드
}
```

### 🔒 보안 고려사항

#### .gitignore 설정

```bash
# 독점 프롬프트 보호
src/constants/prompt-templates.ts
src/constants/system-prompts.ts

# 공개용 더미 파일은 제외
!src/constants/prompt-templates.example.ts
```

#### 공개용 더미 파일 생성

```typescript
// src/constants/prompt-templates.example.ts
/**
 * 프롬프트 템플릿 예시 파일
 * 
 * 실제 사용 시:
 * 1. 이 파일을 prompt-templates.ts로 복사
 * 2. 실제 프롬프트 내용으로 교체
 */

export const BLESSING_PROTOCOL = `
[여기에 실제 축복 프로토콜 내용을 입력하세요]
`;

export const TUTOR_MODE_BEGINNER = `
[여기에 실제 초급 모드 프롬프트를 입력하세요]
`;

// ... 나머지 상수들
```

---

## 3. 구현 체크리스트

### ✅ Git 충돌 방지 체크리스트

- [ ] 변경 전 잠재적 충돌 지점 분석 완료
- [ ] 파일 구조 영향도 평가 완료
- [ ] 스타일 가이드 100% 준수 확인
- [ ] 종속성 충돌 검증 완료
- [ ] Import 경로 일관성 확인
- [ ] 빌드 테스트 통과
- [ ] 타입 체크 통과
- [ ] Commit Message 템플릿 작성

### ✅ 프롬프트 중앙화 체크리스트

- [ ] `src/constants/` 디렉토리 생성
- [ ] 모든 하드코딩된 프롬프트 추출
- [ ] 상수 파일에 논리적 이름으로 정의
- [ ] 원본 파일에서 import로 교체
- [ ] .gitignore에 독점 프롬프트 파일 추가
- [ ] 공개용 더미 파일 생성
- [ ] 문서화 완료

### 📋 Atomic Commit Order (충돌 방지 커밋 순서)

```bash
# 1단계: 상수 파일 추가 (새 파일이므로 충돌 없음)
git add src/constants/prompt-templates.ts
git commit -m "feat: Add centralized prompt templates

[충돌 위험 제거 조치]
- 변경된 파일: src/constants/prompt-templates.ts (신규)
- 충돌 가능성: 없음 (새 파일)

[새로운 아키텍처 요소 설명]
- 프롬프트 상수 중앙 집중화
- 영업비밀 보호 강화
"

# 2단계: .gitignore 업데이트 (독립적 변경)
git add .gitignore
git commit -m "chore: Protect proprietary prompt templates

[충돌 위험 제거 조치]
- 변경된 파일: .gitignore
- 충돌 가능성: 낮음 (독립적 설정 파일)
"

# 3단계: 원본 파일 수정 (기능 변경 없음, 리팩토링만)
git add app/api/tutor/chat/route.ts
git commit -m "refactor: Use centralized prompt templates

[충돌 위험 제거 조치]
- 변경된 파일: app/api/tutor/chat/route.ts
- 충돌 가능성: 중간 (기존 파일 수정)
- 대응 조치: 프롬프트 문자열만 import로 교체, 로직 변경 없음

[테스트 현황]
- 빌드 테스트: ✅
- 타입 체크: ✅
- 로컬 실행: ✅
"

# 4단계: 문서 업데이트
git add ARCHITECTURE_GUIDELINES.md
git commit -m "docs: Add architecture guidelines for conflict prevention"
```

---

## 📚 참고 자료

- [JAYDEN_GRIMOIRE.md](./JAYDEN_GRIMOIRE.md) - 전체 시스템 철학 및 프로토콜
- [EDUCATIONAL_AI_PROMPT.md](./EDUCATIONAL_AI_PROMPT.md) - 교육 AI 핵심 원칙
- `.gitignore` - 보안 설정

---

## 🔄 업데이트 이력

| 날짜 | 버전 | 변경 내용 |
|------|------|----------|
| 2025-11-28 | 1.0.0 | 초기 문서 생성 |

---

**문서 관리자**: Antigravity (Gemini 2.0 Flash Thinking Experimental)  
**최종 검토**: 2025-11-28
