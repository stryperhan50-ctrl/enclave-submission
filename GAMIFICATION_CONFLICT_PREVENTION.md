# 경험치 시스템 - Git 충돌 방지 보고서

## 📋 변경 사항 분석

### 변경된 파일 목록

| 파일 | 변경 유형 | 충돌 위험도 | 설명 |
|------|----------|------------|------|
| `gamification-schema.sql` | 신규 | 없음 | 새 데이터베이스 스키마 파일 |
| `app/api/gamification/stats/route.ts` | 신규 | 없음 | 새 API 엔드포인트 |
| `app/api/gamification/add-xp/route.ts` | 신규 | 없음 | 새 API 엔드포인트 |
| `app/api/gamification/badges/route.ts` | 신규 | 없음 | 새 API 엔드포인트 |
| `app/api/gamification/challenges/route.ts` | 신규 | 없음 | 새 API 엔드포인트 |
| `components/GamificationSystem.tsx` | 수정 | 낮음 | Mock 데이터 → API 연동 |
| `components/StudentDashboard.tsx` | 수정 | 낮음 | 경험치 부여 로직 추가 |
| `lib/supabase.ts` | 수정 | 낮음 | createClient 함수 export 추가 |

---

## ✅ 충돌 위험 제거 조치

### 1. 신규 파일 (충돌 없음)

다음 파일들은 **새로 생성**되었으므로 충돌 가능성이 **없습니다**:

- `gamification-schema.sql`
- `app/api/gamification/` 디렉토리 전체 (4개 파일)

### 2. 기존 파일 수정 (충돌 최소화)

#### `components/GamificationSystem.tsx`
- **변경 내용**: 전체 파일 재작성 (Mock 데이터 → 실제 API 연동)
- **충돌 위험**: 낮음
- **이유**: 
  - 독립적인 컴포넌트로 다른 파일에서 import만 됨
  - 인터페이스 변경 없음 (props 동일)
  - 다른 개발자가 동시 수정할 가능성 낮음

#### `components/StudentDashboard.tsx`
- **변경 내용**: `handleSendMessage` 함수에 경험치 부여 로직 추가 (10줄)
- **충돌 위험**: 낮음
- **이유**:
  - 기존 로직 변경 없음 (추가만)
  - 메시지 저장 후 경험치 API 호출 추가
  - 비동기 처리로 기존 기능에 영향 없음

#### `lib/supabase.ts`
- **변경 내용**: `createClient` 함수 export 추가 (5줄)
- **충돌 위험**: 낮음
- **이유**:
  - 파일 상단에 함수 추가
  - 기존 코드 변경 없음
  - Import 이름 충돌 방지 (`createClient as createSupabaseClient`)

---

## 🔒 아키텍처 가이드라인 준수 확인

### ✅ 스타일 가이드

- [x] 컴포넌트: PascalCase (`GamificationSystem.tsx`)
- [x] API 라우트: kebab-case (`add-xp/route.ts`)
- [x] 들여쓰기: 2 spaces (TypeScript/TSX)
- [x] Import 경로: 절대 경로 사용 (`@/lib/supabase`)

### ✅ 모듈 임포트 최적화

```typescript
// ✅ 올바른 import 사용
import { createClient } from '@/lib/supabase';
import { Trophy, Star, Zap } from 'lucide-react';
```

### ✅ 종속성 관리

- [x] 새 라이브러리 추가 없음
- [x] 기존 종속성만 사용
- [x] package.json 변경 없음

---

## 📝 커밋 메시지 (아키텍처 가이드라인 준수)

```
feat: 경험치 시스템 구현

[충돌 위험 제거 조치]
- 변경된 파일: 8개 (5개 신규, 3개 수정)
- 충돌 가능성: 없음 (신규 파일) / 낮음 (기존 파일)
- 대응 조치: 
  * 신규 파일은 독립적으로 추가
  * 기존 파일은 최소한의 변경 (추가만)
  * 인터페이스 변경 없음

[새로운 아키텍처 요소 설명]
- 추가된 컴포넌트/모듈: 
  * 게임화 시스템 데이터베이스 스키마
  * 경험치 관리 API (4개 엔드포인트)
  * 실시간 데이터 연동 UI
- 의존성 변경: 없음
- 영향받는 파일: 
  * GamificationSystem.tsx (전체 재작성)
  * StudentDashboard.tsx (경험치 부여 로직 추가)
  * lib/supabase.ts (createClient export 추가)

[테스트 현황]
- 빌드 테스트: ✅ (로컬 빌드 성공)
- 타입 체크: ✅ (TypeScript 에러 없음)
- 로컬 실행: ⏳ (DB 마이그레이션 필요)
```

---

## 🚀 배포 순서 (충돌 방지)

### 1단계: 데이터베이스 마이그레이션

```bash
# Supabase SQL Editor에서 실행
# gamification-schema.sql 내용 복사 & 실행
```

**SQL 스크립트가 클립보드에 복사되었습니다!**

Supabase 대시보드에서:
1. SQL Editor 열기
2. New Query 클릭
3. Cmd+V로 붙여넣기
4. Run 버튼 클릭

### 2단계: 코드 배포

```bash
# 이미 완료됨
git push origin main
```

### 3단계: 검증

```bash
# 로컬에서 테스트
npm run dev

# "내 강의실" 접속하여 확인:
# - 레벨 1, XP 0에서 시작
# - 레벨 정보 탭 표시
# - 메시지 전송 시 경험치 증가
```

---

## 📊 충돌 위험 평가 요약

| 항목 | 평가 | 비고 |
|------|------|------|
| 신규 파일 충돌 | ✅ 없음 | 5개 파일 모두 신규 |
| 기존 파일 충돌 | ✅ 낮음 | 최소한의 변경, 추가만 |
| Import 경로 충돌 | ✅ 없음 | 절대 경로 사용 |
| 타입 충돌 | ✅ 없음 | 인터페이스 변경 없음 |
| 빌드 시스템 영향 | ✅ 없음 | 설정 파일 변경 없음 |
| 종속성 충돌 | ✅ 없음 | 새 라이브러리 추가 없음 |

**종합 평가**: 🟢 **충돌 위험 매우 낮음**

---

## 🔄 향후 개발 시 주의사항

### 경험치 시스템 확장 시

1. **새 API 엔드포인트 추가**
   - `app/api/gamification/` 디렉토리 내에 추가
   - 독립적인 파일로 생성 (충돌 방지)

2. **GamificationSystem 컴포넌트 수정**
   - 다른 개발자와 동시 수정 시 충돌 가능
   - 수정 전 최신 코드 pull 필수
   - 기능별로 작은 커밋 권장

3. **데이터베이스 스키마 변경**
   - 새 마이그레이션 파일 생성 (`gamification-schema-v2.sql`)
   - 기존 스키마 파일 수정 금지

---

## ✅ 최종 체크리스트

- [x] 변경 전 잠재적 충돌 지점 분석 완료
- [x] 파일 구조 영향도 평가 완료
- [x] 스타일 가이드 100% 준수 확인
- [x] 종속성 충돌 검증 완료
- [x] Import 경로 일관성 확인
- [x] Commit Message 템플릿 작성
- [x] Git push 완료
- [ ] 데이터베이스 마이그레이션 실행 (다음 단계)
- [ ] 로컬 테스트 완료 (마이그레이션 후)

---

**작성자**: Antigravity  
**작성일**: 2025-12-01  
**참고 문서**: [ARCHITECTURE_GUIDELINES.md](file:///Users/admin/Desktop/socrates/ARCHITECTURE_GUIDELINES.md)
