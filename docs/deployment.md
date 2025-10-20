# 배포 가이드

Vercel을 통해 프로젝트를 프로덕션 환경에 배포하는 방법을 안내합니다.

## Vercel 배포

Vercel은 Next.js를 만든 회사로, 최적화된 배포 환경을 제공합니다.

### 1. Vercel 계정 생성

1. [https://vercel.com](https://vercel.com) 접속
2. GitHub 계정으로 로그인

### 2. 프로젝트 배포

#### Git 저장소가 있는 경우

1. Vercel 대시보드 → **Add New** → **Project**
2. Git 저장소 선택 (GitHub/GitLab/Bitbucket)
3. **Import** 클릭

#### Git 저장소가 없는 경우

```bash
# Vercel CLI 설치
npm i -g vercel

# 프로젝트 루트에서 실행
vercel
```

### 3. 환경변수 설정

Vercel 프로젝트 → **Settings** → **Environment Variables**:

```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
```

**중요**: Production, Preview, Development 모두 체크

### 4. 배포 완료

- **URL**: `https://your-project.vercel.app`
- Git push 시 자동 배포
- PR 생성 시 미리보기 URL 자동 생성

---

## 배포 전 체크리스트

- [ ] `.env.local` 파일이 Git에 커밋되지 않았는지 확인
- [ ] 환경변수가 배포 플랫폼에 설정되었는지 확인
- [ ] Supabase RLS 정책이 활성화되었는지 확인
- [ ] `yarn build` 명령어가 로컬에서 성공하는지 테스트
- [ ] 프로덕션 도메인에서 이미지 업로드 테스트
- [ ] 인증 플로우 테스트 (회원가입/로그인/로그아웃)

---

## 성능 최적화

### 이미지 최적화

Next.js Image 컴포넌트 사용:

```tsx
import Image from 'next/image'

<Image
  src="/hero.png"
  alt="Hero"
  width={1200}
  height={600}
  priority  // LCP 개선
/>
```

### 빌드 분석

```bash
# 번들 크기 분석
ANALYZE=true yarn build
```

### 캐싱 설정

`next.config.ts`:

```ts
const nextConfig = {
  images: {
    minimumCacheTTL: 60,
  },
}
```

---

## 도메인 연결

1. Vercel 프로젝트 → **Settings** → **Domains**
2. 도메인 입력 → DNS 설정 안내 확인
3. DNS 제공업체에서 A/CNAME 레코드 추가

---

## SSL/HTTPS

Vercel은 자동으로 Let's Encrypt SSL 인증서를 발급합니다. 별도 설정 불필요.

---

## 모니터링

### Vercel Analytics

```bash
yarn add @vercel/analytics
```

`src/app/layout.tsx`:

```tsx
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### Sentry 에러 트래킹

```bash
yarn add @sentry/nextjs
```

[Sentry 공식 문서](https://docs.sentry.io/platforms/javascript/guides/nextjs/) 참고

---

## 다음 단계

- [API 레퍼런스](./api-reference.md) - Server Actions 및 함수
- [문제 해결](./troubleshooting.md) - 배포 관련 오류 해결