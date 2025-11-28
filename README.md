# Socrates Tutor (Enclave AI)

AI 기반 소크라테스식 대화형 학습 플랫폼

## 🎯 프로젝트 개요

**Socrates Tutor**는 AI를 활용한 혁신적인 교육 플랫폼으로, 소크라테스식 질문법을 통해 학습자의 비판적 사고력을 키우는 것을 목표로 합니다.

### 주요 기능

- 🎓 **멀티롤 인증 시스템**: 학생, 교사, 학부모 역할별 맞춤 대시보드
- 🤖 **AI 튜터**: Gemini 2.5 Flash + Groq Llama 3.3 듀얼 엔진
- 📊 **학습 진단**: 8개 질문 기반 학습 성향 분석 및 맞춤형 모드 추천
- 💬 **실시간 채팅**: 자동 스크롤, 여러 줄 입력, 마크다운 지원
- 📄 **파일 분석**: 이미지, PDF, TXT 파일 업로드 및 AI 분석
- 🎮 **게임화 시스템**: 학습 통계, 배지, 진도 추적
- 🔄 **무중단 서비스**: API 키 자동 회전 (Immortal Engine)

## 🛠️ 기술 스택

### Frontend
- **Next.js 14** - React 프레임워크
- **TypeScript** - 타입 안정성
- **TailwindCSS** - 스타일링
- **Framer Motion** - 애니메이션
- **Lucide React** - 아이콘

### Backend
- **Supabase** - 인증 및 데이터베이스 (PostgreSQL)
- **Google Gemini 2.5 Flash** - 주력 AI 모델
- **Groq Llama 3.3 70B** - 보조 AI 모델
- **Row Level Security (RLS)** - 데이터 보안

### AI 최적화
- **Code Speedster** - 언어 필터링 및 응답 품질 관리
- **Gemini Keychain** - API 키 자동 회전 (4개 키)
- **Groq Keychain** - API 키 자동 회전 (2개 키)
- **Zeus Gem** - 듀얼 AI 엔진 전략 (race/gemini-only)

## 📦 설치 방법

### 1. 저장소 클론
```bash
git clone https://github.com/stryperhan50-ctrl/t.git
cd t
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 환경 변수 설정
```bash
cp env-example.sh .env.local
```

`.env.local` 파일을 열어 다음 값들을 설정:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google Gemini API (최대 4개 키)
GOOGLE_API_KEY=your_gemini_key_1
GOOGLE_API_KEY_2=your_gemini_key_2
GOOGLE_API_KEY_3=your_gemini_key_3
GOOGLE_API_KEY_4=your_gemini_key_4

# Groq API (최대 2개 키)
GROQ_API_KEY=your_groq_key_1
GROQ_API_KEY_2=your_groq_key_2

# Zeus Strategy (race | gemini-only)
ZEUS_STRATEGY=race
```

### 4. 데이터베이스 설정

Supabase 프로젝트에서 다음 SQL 파일들을 순서대로 실행:

```bash
1. supabase-schema.sql           # 기본 스키마
2. fix-rls-policies.sql          # RLS 정책
3. fix-auth-trigger.sql          # 인증 트리거
4. supabase-socratic-logic.sql   # 소크라테스 로직
5. schema-update-nullable-student.sql  # 스키마 업데이트
```

### 5. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

## 🚀 배포 (Vercel)

### 1. Vercel 프로젝트 생성
```bash
npm install -g vercel
vercel login
vercel
```

### 2. 환경 변수 설정
Vercel 대시보드에서 `.env.local`의 모든 변수를 추가

### 3. 배포
```bash
vercel --prod
```

## 📁 프로젝트 구조

```
socrates/
├── app/
│   ├── api/
│   │   ├── tutor/
│   │   │   ├── chat/route.ts          # 메인 AI 채팅 API
│   │   │   ├── analyze-image/route.ts # 파일 분석 API
│   │   │   └── message/route.ts       # 메시지 관리
│   │   └── refute/route.ts            # 논박 엔진 (APOLLON SCE)
│   ├── diagnostic/page.tsx            # 학습 진단 페이지
│   ├── refute/page.tsx                # 논박 엔진 페이지 (New)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                       # 메인 페이지
├── components/
│   ├── ChatInterface.tsx              # 채팅 UI
│   ├── GamificationSystem.tsx         # 게임화 시스템
│   ├── IntegratedPlatform.tsx         # 통합 플랫폼
│   ├── LandingPage.tsx                # 랜딩 페이지
│   ├── SocraticDiagnostic.tsx         # 학습 진단
│   ├── StudentDashboard.tsx           # 학생 대시보드
│   ├── TeacherDashboard.tsx           # 교사 대시보드
│   └── ParentDashboard.tsx            # 학부모 대시보드
├── lib/
│   ├── code-speedster.ts              # 언어 필터링 엔진
│   ├── gemini-keychain.ts             # Gemini 키 관리
│   ├── groq-keychain.ts               # Groq 키 관리
│   ├── llm-providers.ts               # LLM 프로바이더
│   ├── qwen-optimizer.ts              # Qwen 최적화
│   └── supabase.ts                    # Supabase 클라이언트
├── scripts/                           # 유틸리티 스크립트 (New)
│   ├── debug-models.js
│   ├── env-example.sh
│   └── test-grammar-correction.ts
├── reference/                         # 레거시/참조 파일 (New)
│   ├── socrates-landing.html
│   └── refute.html
├── public/                            # 정적 자산 (New)
├── context/
│   └── AuthContext.tsx                # 인증 컨텍스트
├── types/
│   └── supabase.ts                    # Supabase 타입
├── JAYDEN_GRIMOIRE.md                 # 🔒 독점 AI 프로토콜
├── EDUCATIONAL_AI_PROMPT.md           # 🔒 교육 AI 원칙
├── ARCHITECTURE_GUIDELINES.md         # 아키텍처 가이드
├── CONFLICT_RISK_ANALYSIS.md          # 충돌 위험 분석
└── PROMPT_CENTRALIZATION_GUIDE.md     # 프롬프트 관리 가이드
```

## 🔐 보안

### 환경 변수 관리
- ✅ 모든 API 키는 환경 변수로 관리
- ✅ `.env.local`은 `.gitignore`에 포함
- ✅ `env-example.sh`로 템플릿 제공

### 독점 프로토콜 보호
- 🔒 `JAYDEN_GRIMOIRE.md` - Git 추적 제외
- 🔒 `EDUCATIONAL_AI_PROMPT.md` - Git 추적 제외
- 🔒 `BLESSING_PROTOCOL` - 코드 내 보호
- 🔒 `VANISHING_POINT_ENGINE` - 코드 내 보호
- 🔒 `META_HESTIA_LOGIC` - 코드 내 보호

### Row Level Security (RLS)
- 사용자별 데이터 접근 제어
- 학생-교사-학부모 관계 기반 권한 관리
- SQL Injection 방지

## 📊 주요 기능 상세

### 1. 학습 진단 시스템
- 8개 질문 기반 성향 분석
- 4가지 카테고리: 자율성, 호기심, 메타인지, 회복탄력성
- 자동 튜터 모드 추천 (Beginner/Intermediate/Advanced/Master)

### 2. AI 튜터 모드
- 🌱 **초급 모드**: 부드러운 가이드, 작은 성공 경험
- ⚡ **중급 모드**: 균형잡힌 도전, 간결한 질문 중심
- 🧠 **고급 모드**: 강력한 소크라테스식 반박
- 👨‍🏫 **교육자 모드**: 교사 협력 조교

### 3. 언어 품질 관리
- **Pure Korean Enforcement**: 기술 용어 외 영어 혼용 방지
- **Language Detection**: `franc-min` 라이브러리 활용
- **Auto Retry**: 잘못된 언어 감지 시 자동 재생성 (최대 2회)
- **Character Filtering**: 러시아어, 일본어, 중국어 등 제거

### 4. API 키 자동 회전 (Immortal Engine)
- Rate Limit(429) 발생 시 자동 키 교체
- Gemini: 최대 4개 키 (분당 60 요청)
- Groq: 최대 2개 키 (분당 60 요청)
- 무중단 서비스 보장

## 🎯 로드맵

### Phase 1 (완료 ✅)
- [x] 멀티롤 인증 시스템
- [x] AI 튜터 기본 기능
- [x] 학습 진단 시스템
- [x] 파일 업로드 분석
- [x] API 키 자동 회전

### Phase 2 (진행 중 🔄)
- [ ] 대화 기록 복원 기능
- [ ] Teacher Dashboard 실제 기능
- [ ] Parent Dashboard 실제 기능
- [ ] 학습 통계 그래프

### Phase 3 (계획 📋)
- [ ] WordPress 랜딩 페이지
- [ ] 음성 입력/출력
- [ ] 다국어 지원 (i18n)
- [ ] PWA 오프라인 모드

## 📝 개발 세션 로그

상세한 개발 히스토리는 `JAYDEN_GRIMOIRE.md` 참조

## 🤝 기여

프라이빗 프로젝트이므로 외부 기여는 받지 않습니다.

## 📄 라이선스

Proprietary - All Rights Reserved

## 👤 개발자

**GitHub**: [@stryperhan50-ctrl](https://github.com/stryperhan50-ctrl)

---

**최종 업데이트**: 2025-11-28
