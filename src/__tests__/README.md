# 테스트 가이드

이 디렉토리에는 프로젝트의 모든 테스트 파일이 포함되어 있습니다.

## 📁 디렉토리 구조

```
src/__tests__/
├── setup.ts              # 테스트 환경 초기화
├── unit/                 # 단위 테스트
│   └── post-utils.test.ts
└── integration/          # 통합 테스트
    └── (추후 추가)

e2e/                      # E2E 테스트
└── auth.spec.ts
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
테스트용 환경 변수는 `src/__tests__/setup.ts`에서 설정됩니다.

## 📚 참고 자료

- [Vitest 문서](https://vitest.dev/)
- [Playwright 문서](https://playwright.dev/)
- [Testing Library 문서](https://testing-library.com/)