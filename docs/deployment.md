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
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = your-anon-public-key
NEXT_PUBLIC_SITE_URL = https://your-project.vercel.app
```

**중요**:
- Production, Preview, Development 모두 체크
- `NEXT_PUBLIC_SITE_URL`은 실제 배포된 URL로 설정
- 커스텀 도메인 사용 시 해당 도메인으로 변경

### 4. 배포 완료

- **URL**: `https://your-project.vercel.app`
- Git push 시 자동 배포
- PR 생성 시 미리보기 URL 자동 생성

---

## 소셜 로그인 프로덕션 설정

프로덕션 환경에서 Google OAuth가 작동하려면 추가 설정이 필요합니다.

### 1. Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. API 및 서비스 → 사용자 인증 정보
3. OAuth 2.0 클라이언트 ID 선택
4. **승인된 JavaScript 원본** 추가:
   ```
   https://your-project.vercel.app
   ```
5. **승인된 리디렉션 URI** 추가:
   ```
   https://your-supabase-project.supabase.co/auth/v1/callback
   ```

### 2. Supabase URL Configuration

1. [Supabase Dashboard](https://supabase.com/dashboard) → 프로젝트 선택
2. Authentication → URL Configuration
3. **Site URL** 변경:
   ```
   https://your-project.vercel.app
   ```
4. **Redirect URLs** 추가:
   ```
   https://your-project.vercel.app/auth/callback
   ```

### 3. Google OAuth 앱 검토 (선택)

일반 사용자가 로그인하려면:
1. Google Cloud Console → OAuth 동의 화면
2. **앱 게시** 클릭
3. Google 검토 신청 (1-2주 소요)

**참고**: 검토 전에는 테스트 사용자로 추가한 계정만 로그인 가능

---

## 배포 전 체크리스트

### 환경 설정
- [ ] `.env.local` 파일이 Git에 커밋되지 않았는지 확인
- [ ] Vercel 환경변수 설정 완료 (3개 모두)
- [ ] `NEXT_PUBLIC_SITE_URL`이 실제 URL로 설정됨

### Supabase 설정
- [ ] Supabase RLS 정책이 활성화되었는지 확인
- [ ] Supabase Site URL이 프로덕션 URL로 변경됨
- [ ] Supabase Redirect URLs에 프로덕션 URL 추가됨

### 소셜 로그인
- [ ] Google Cloud Console에 프로덕션 URL 추가
- [ ] Google OAuth 리디렉션 URI 설정 완료

### 빌드 & 테스트
- [ ] `yarn build` 명령어가 로컬에서 성공하는지 테스트
- [ ] 프로덕션 환경에서 Google 로그인 테스트
- [ ] 프로덕션 환경에서 이미지 업로드 테스트
- [ ] 프로덕션 환경에서 다크모드 테스트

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