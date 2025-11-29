# 🚀 Vercel 배포 가이드

## 📋 배포 전 체크리스트

### 1. 환경 변수 준비
`.env.local` 파일의 모든 변수를 복사해두세요:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Google Gemini API (Primary)
GOOGLE_API_KEY=
GOOGLE_API_KEY_2=
GOOGLE_API_KEY_3=
GOOGLE_API_KEY_4=

# Groq API (Fallback)
GROQ_API_KEY=
GROQ_API_KEY_2=

# Zeus Strategy (Recommended)
ZEUS_STRATEGY=gemini-only
```

### 2. GitHub 리포지토리 확인
- ✅ 프라이빗 리포지토리: `https://github.com/stryperhan50-ctrl/t`
- ✅ main 브랜치 푸시 완료

---

## 🌐 Vercel 배포 단계

### Step 1: Vercel 계정 연동

1. **Vercel 웹사이트 접속**
   ```
   https://vercel.com
   ```

2. **GitHub 계정으로 로그인**
   - "Continue with GitHub" 클릭
   - GitHub 권한 승인

### Step 2: 프로젝트 Import

1. **New Project 클릭**
   - 대시보드에서 "Add New..." → "Project"

2. **GitHub 리포지토리 선택**
   - `stryperhan50-ctrl/t` 검색
   - "Import" 클릭

3. **프로젝트 설정**
   ```
   Framework Preset: Next.js
   Root Directory: ./
   Build Command: npm run build (자동 감지)
   Output Directory: .next (자동 감지)
   Install Command: npm install (자동 감지)
   ```

### Step 3: 환경 변수 설정

1. **Environment Variables 섹션 펼치기**

2. **모든 환경 변수 추가**
   ```
   Key: NEXT_PUBLIC_SUPABASE_URL
   Value: [Supabase URL]
   Environment: Production, Preview, Development (모두 선택)
   
   Key: NEXT_PUBLIC_SUPABASE_ANON_KEY
   Value: [Supabase Anon Key]
   Environment: Production, Preview, Development
   
   Key: GOOGLE_API_KEY
   Value: [Gemini API Key 1]
   Environment: Production, Preview, Development
   
   ... (나머지 키들도 동일하게 추가)
   ```

3. **Deploy 버튼 클릭**

### Step 4: 배포 완료 대기

- 빌드 로그 실시간 확인
- 약 2-5분 소요
- 성공 시 배포 URL 생성: `https://your-project.vercel.app`

---

## 🔒 접근 제한 설정

### 방법 1: Vercel Password Protection (Pro 플랜 필요)

1. **프로젝트 Settings → Deployment Protection**
2. **Password Protection 활성화**
   ```
   Password: [원하는 비밀번호]
   ```
3. **Save** 클릭

**장점**: 간단하고 빠름  
**단점**: Pro 플랜 필요 ($20/월)

---

### 방법 2: Vercel Authentication (무료)

1. **Settings → Deployment Protection**
2. **Vercel Authentication 활성화**
   - Vercel 계정으로 로그인한 사람만 접근 가능
   - 팀원 초대 가능

**장점**: 무료  
**단점**: Vercel 계정 필요

---

### 방법 3: 애플리케이션 레벨 인증 (무료, 추천!)

이미 Supabase Auth가 구현되어 있으므로 `middleware.ts`로 보호:

**특징**:
- ✅ 로그인하지 않은 사용자는 랜딩 페이지만 접근
- ✅ 로그인 후 모든 기능 사용 가능
- ✅ 완전 무료
- ✅ 세밀한 접근 제어 가능

**이미 추가됨**: `middleware.ts` 파일 생성 완료

---

### 방법 4: IP 화이트리스트 (Enterprise 플랜)

1. **Settings → Security → IP Allowlist**
2. **허용할 IP 주소 추가**
   ```
   예: 123.456.789.0/24
   ```

**장점**: 특정 사무실/집에서만 접근  
**단점**: Enterprise 플랜 필요

---

## 🔧 배포 후 설정

### 1. 커스텀 도메인 연결 (선택)

1. **Settings → Domains**
2. **Add Domain**
   ```
   예: socrates-tutor.com
   ```
3. **DNS 설정**
   - A Record: 76.76.21.21
   - CNAME: cname.vercel-dns.com

### 2. 환경 변수 업데이트

새 API 키 추가 시:
1. **Settings → Environment Variables**
2. **Add New** 클릭
3. **Redeploy** 필요

### 3. 자동 배포 설정

**이미 활성화됨**:
- `main` 브랜치에 푸시하면 자동 배포
- Pull Request 생성 시 Preview 배포

---

## 🐛 트러블슈팅

### 빌드 실패 시

1. **로그 확인**
   ```
   Deployments → [실패한 배포] → View Function Logs
   ```

2. **일반적인 문제**
   - 환경 변수 누락
   - TypeScript 에러
   - 의존성 버전 충돌

3. **해결 방법**
   ```bash
   # 로컬에서 빌드 테스트
   npm run build
   
   # 성공하면 다시 푸시
   git push origin main
   ```

### 런타임 에러 시

1. **Function Logs 확인**
   ```
   Settings → Functions → View Logs
   ```

2. **Supabase 연결 확인**
   - URL과 Anon Key가 정확한지 확인
   - RLS 정책 확인

3. **API 키 확인**
   - Gemini/Groq 키가 유효한지 확인
   - Rate Limit 확인

---

## 📊 모니터링

### 1. Analytics (Pro 플랜)
- 방문자 수
- 페이지 뷰
- 성능 지표

### 2. Speed Insights (무료)
- Core Web Vitals
- 성능 점수

### 3. Logs (무료)
- Function 실행 로그
- 에러 추적

---

## 🔄 재배포 방법

### 자동 재배포
```bash
# 코드 수정 후
git add .
git commit -m "feat: Add new feature"
git push origin main

# Vercel이 자동으로 감지하고 배포
```

### 수동 재배포
1. **Vercel 대시보드**
2. **Deployments → [최신 배포]**
3. **⋯ → Redeploy**

---

## 💡 추천 설정

### 1. 프로덕션 환경 최적화

**vercel.json** 추가 (선택):
```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["icn1"],
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 60
    }
  }
}
```

### 2. 리전 설정
- `icn1`: 서울 (한국 사용자 대상)
- `hnd1`: 도쿄 (아시아 태평양)
- `sfo1`: 샌프란시스코 (미국 서부)

### 3. 함수 타임아웃
- 기본: 10초
- Pro: 60초
- Enterprise: 900초

---

## 🎯 배포 완료 후 체크리스트

- [ ] 배포 URL 접속 확인
- [ ] 랜딩 페이지 정상 표시
- [ ] 회원가입/로그인 테스트
- [ ] AI 채팅 기능 테스트
- [ ] 파일 업로드 테스트
- [ ] 학습 진단 테스트
- [ ] 모든 대시보드 확인
- [ ] 모바일 반응형 확인
- [ ] 성능 테스트 (Speed Insights)

---

## 📞 지원

**Vercel 문서**: https://vercel.com/docs  
**Next.js 문서**: https://nextjs.org/docs  
**Supabase 문서**: https://supabase.com/docs

---

**최종 업데이트**: 2025-11-28
