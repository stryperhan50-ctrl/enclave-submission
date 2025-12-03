# =============================================
# Supabase 설정
# =============================================

# Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Supabase Anon Key (공개 키)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# =============================================
# Google Gemini API (Primary)
# =============================================

# Gemini API Keys (Keychain Rotation)
GOOGLE_API_KEY=AIzaSy...
GOOGLE_API_KEY_2=AIzaSy...
GOOGLE_API_KEY_3=AIzaSy...
GOOGLE_API_KEY_4=AIzaSy...

# =============================================
# Groq API (Fallback)
# =============================================

# Groq API Keys (Keychain Rotation)
GROQ_API_KEY=gsk_...
# GROQ_API_KEY=gsk_...
# GROQ_API_KEY_2=gsk_...

# =============================================
# AI Strategy Configuration
# =============================================

# Multi-LLM Strategy: 'gemini-only' (Recommended) | 'groq-only' | 'race'
ZEUS_STRATEGY=gemini-only

# =============================================
# 애플리케이션 설정
# =============================================

# 애플리케이션 URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# 환경 (development, production)
NODE_ENV=development

# =============================================
# Vercel 배포 체크리스트
# =============================================

# 1. Vercel Dashboard -> Settings -> Environment Variables
# 2. 위 변수들을 모두 추가 (특히 GOOGLE_API_KEY 1~4 필수)
# 3. ZEUS_STRATEGY는 'gemini-only'로 설정

# =============================================
# Supabase 설정 가이드
# =============================================

# 1. Supabase 프로젝트 생성
#    https://supabase.com/dashboard
#
# 2. Project Settings → API 에서 키 복사
#    - Project URL → NEXT_PUBLIC_SUPABASE_URL
#    - anon/public key → NEXT_PUBLIC_SUPABASE_ANON_KEY
#
# 3. SQL Editor에서 스키마 실행
#    - supabase-schema.sql 파일 내용 복사
#    - SQL Editor에서 실행
#
# 4. Authentication 설정
#    - Authentication → Providers
#    - Email 활성화
#    - 이메일 템플릿 설정
#
# 5. Storage 설정 (선택사항)
#    - Storage → New Bucket
#    - avatars 버킷 생성 (공개)
#
# 6. RLS (Row Level Security) 확인
#    - Database → Tables
#    - 각 테이블 RLS 활성화 확인

# =============================================
# Claude API 키 발급
# =============================================

# 1. Anthropic Console 접속
#    https://console.anthropic.com/
#
# 2. API Keys → Create Key
#
# 3. 키 복사하여 ANTHROPIC_API_KEY에 입력
#
# 주의: 이 키는 절대 프론트엔드에서 사용하지 말 것!
#       서버 사이드 (API Routes)에서만 사용

# =============================================
# 보안 주의사항
# =============================================

# ⚠️ .env.local 파일은 절대 Git에 커밋하지 마세요!
# ⚠️ .gitignore에 .env.local이 포함되어 있는지 확인하세요!
# ⚠️ 프로덕션에서는 환경 변수를 호스팅 플랫폼에서 설정하세요!

# Vercel 배포 시:
# - Vercel Dashboard → Settings → Environment Variables
# - 각 변수 추가

# =============================================
# 테스트 계정 (개발용)
# =============================================

# 개발 중에는 Supabase Dashboard에서 직접 테스트 계정 생성:
# 1. Authentication → Users → Add user
# 2. 이메일/비밀번호 설정
# 3. user_profiles 테이블에 역할 정보 추가