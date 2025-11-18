# 테스트 가이드

이 디렉토리에는 프로젝트의 모든 테스트 파일이 포함되어 있습니다.

## ⚡ Vitest란?

**Vitest**는 Vite 기반의 초고속 단위 테스트 프레임워크입니다.

**핵심 특징:**
- ⚡ Jest 대비 10~20배 빠른 속도 (ESM 기반)
- 🎯 Jest 호환 API (`describe`, `it`, `expect`)
- 🔥 HMR 지원 (코드 변경 시 즉시 재실행)
- 📦 TypeScript 네이티브 지원 (별도 설정 불필요)
- 🎨 UI 모드 제공 (`yarn test:ui`)

**왜 사용하는가?**
- **보안 검증**: XSS 공격 방지 로직 테스트
- **버그 조기 발견**: 개발 중 즉시 피드백
- **리팩토링 안전성**: 기존 기능 파괴 방지
- **코드 품질 보증**: 커버리지 50% 강제

## 📂 Vitest 관련 파일

### `vitest.config.ts` (루트)
Vitest 메인 설정 파일

```typescript
주요 설정:
- environment: 'jsdom'        // 브라우저 DOM 시뮬레이션
- setupFiles: 'setup.ts'      // 테스트 전 초기화
- coverage: 50% 목표          // 커버리지 임계값
- alias: @ → src/             // Path alias
- css: false                  // Tailwind v4 충돌 방지
```

### `src/__tests__/setup.ts`
모든 테스트 전에 자동 실행되는 초기화 파일

```typescript
역할:
- @testing-library/jest-dom import (DOM matcher)
- afterEach(() => cleanup())  (메모리 누수 방지)
- 환경 변수 모킹 (Supabase URL 등)
- window.matchMedia 모킹 (다크모드 테스트)
- IntersectionObserver 모킹 (Lazy loading)
```

## 🎭 Playwright란?

**Playwright**는 Microsoft의 차세대 E2E(End-to-End) 테스트 프레임워크입니다.

**핵심 특징:**
- 🌐 다중 브라우저 지원 (Chromium, Firefox, WebKit)
- ⚡ Selenium 대비 빠른 속도 (브라우저 직접 제어)
- 🎯 Auto-wait, Auto-retry (flaky 테스트 최소화)
- 🎬 실패 시 스크린샷/비디오/추적 자동 저장
- 📱 모바일 에뮬레이션 지원

**왜 사용하는가?**
- **실제 사용자 시나리오 검증**: 로그인 → 대시보드 → 게시물 작성 전체 플로우
- **Middleware 검증**: Next.js 인증 가드 등 단위 테스트 불가능한 영역
- **UI/UX 일관성**: 에러 메시지, 네비게이션 실제 동작 확인
- **크로스 브라우저 호환성**: Chrome/Firefox/Safari 동시 테스트

## 📂 Playwright 관련 파일

### `playwright.config.ts` (루트)
Playwright 메인 설정 파일

```typescript
주요 설정:
- testDir: './e2e'                   // 테스트 파일 위치
- baseURL: 'http://localhost:3000'  // 테스트 URL
- retries: CI ? 2 : 0                // 실패 시 재시도
- trace: 'on-first-retry'            // 디버깅 정보
- webServer: 'yarn dev'              // 서버 자동 실행
```

### `.env.test` (루트)
E2E 테스트용 환경 변수 (Git에서 제외됨)

```bash
TEST_EMAIL=test@example.com
TEST_PASSWORD=testpassword123
NEXT_PUBLIC_SUPABASE_URL=https://test.supabase.co
```

## 📁 디렉토리 구조

```
src/__tests__/
├── setup.ts              # 테스트 환경 초기화
├── unit/                 # 단위 테스트
│   └── post-utils.test.ts
└── integration/          # 통합 테스트 (Day 2 예정)
    └── (추후 추가)

e2e/                      # E2E 테스트 (Playwright)
├── auth.spec.ts          # 인증 플로우 (10개)
└── posts.spec.ts         # 게시물 CRUD (Day 5 예정)
```

## 🧪 테스트 유형

### 1. 단위 테스트 (Unit Tests)
- **위치**: `src/__tests__/unit/`
- **목적**: 개별 함수/모듈 테스트
- **실행**: `yarn test`
- **예시**: `post-utils.test.ts` - 유틸리티 함수 테스트

### 2. 통합 테스트 (Integration Tests)
- **위치**: `src/__tests__/integration/`
- **목적**: 여러 모듈의 상호작용 테스트
- **실행**: `yarn test`
- **예시**: Server Actions 테스트

### 3. E2E 테스트 (End-to-End Tests)
- **위치**: `e2e/`
- **목적**: 실제 사용자 시나리오 테스트
- **실행**: `yarn test:e2e`
- **예시**: `auth.spec.ts` - 로그인/회원가입 플로우

## 🚀 테스트 실행 명령어

```bash
# 단위/통합 테스트 (watch 모드)
yarn test

# 테스트 UI (브라우저에서 확인)
yarn test:ui

# 커버리지 확인
yarn test:coverage

# E2E 테스트
yarn test:e2e

# E2E 테스트 UI (디버깅용)
yarn test:e2e:ui

# E2E 테스트 디버그 모드
yarn test:e2e:debug
```

## ✍️ 테스트 작성 가이드

### 단위 테스트 예제

```typescript
import { describe, it, expect } from 'vitest'
import { myFunction } from '@/lib/utils'

describe('myFunction', () => {
  it('should return expected value', () => {
    const result = myFunction('input')
    expect(result).toBe('expected')
  })
})
```

### E2E 테스트 예제

```typescript
import { test, expect } from '@playwright/test'

test('should navigate to dashboard', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('이메일').fill('test@example.com')
  await page.getByRole('button', { name: '로그인' }).click()

  await expect(page).toHaveURL('/dashboard')
})
```

## 📊 커버리지 목표

- **라인 커버리지**: 50% 이상
- **함수 커버리지**: 50% 이상
- **분기 커버리지**: 50% 이상

## 🎯 우선순위

1. **핵심 비즈니스 로직** (유틸리티 함수)
2. **인증 플로우** (로그인, 회원가입)
3. **데이터 변경 작업** (Server Actions)
4. **UI 컴포넌트** (사용자 인터랙션)

## 🔧 트러블슈팅

### Vitest 실행 오류
```bash
# 캐시 삭제
rm -rf node_modules/.vitest
yarn test
```

### Playwright 브라우저 설치
```bash
npx playwright install
```

### 환경 변수 설정
- **Vitest**: `src/__tests__/setup.ts`에서 모킹
- **Playwright**: `.env.test` 파일에서 로드 (Git에서 제외)

## 📚 참고 자료

- [Vitest 문서](https://vitest.dev/)
- [Playwright 문서](https://playwright.dev/)
- [Testing Library 문서](https://testing-library.com/)