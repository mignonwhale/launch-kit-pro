# 🚀 Next.js Launch Kit

> **프로덕션 레디 SaaS 보일러플레이트**
> Next.js 15 + Supabase + Tiptap 에디터로 빠르게 시작하세요

빠른 MVP 개발을 위한 모든 것이 준비된 보일러플레이트입니다. 인증부터 리치 텍스트 에디터, 대시보드까지 즉시 사용 가능한 풀스택 솔루션을 제공합니다.

 [데모 보기](https://launch-kit-gold.vercel.app)

---

## ✨ 주요 기능

### 🔐 인증 시스템
- ✅ 이메일 회원가입/로그인
- ✅ Google 소셜 로그인 (OAuth 2.0)
- ✅ 비밀번호 재설정 (이메일 링크 방식)
- ✅ 프로필 관리 (아바타, 이름 수정)
- ✅ 세션 관리 (쿠키 기반, httpOnly)

### ✍️ 강력한 Tiptap 에디터
- ✅ **Simple UI Template** 기반 (모듈화 구조)
- ✅ 이미지 업로드 (Supabase Storage 연동)
- ✅ 유튜브 임베딩
- ✅ 링크, 볼드, 이탤릭, 헤딩, 리스트 등
- ✅ TaskList (체크박스)
- ✅ Text Align (정렬)
- ✅ Highlight (형광펜)
- ✅ 코드 블록, 인용구, 구분선
- ✅ Blob URL 워크플로우 (성능 최적화)

### 🎨 현대적인 UI/UX
- ✅ **Tailwind CSS v4** (CSS 변수 기반)
- ✅ **shadcn/ui** (New York 스타일)
- ✅ 다크모드 (light/dark/system)
- ✅ 완벽한 반응형 디자인
- ✅ 스켈레톤 로딩 상태
- ✅ 에러 바운더리
- ✅ Toast 알림

### 📊 대시보드 & CRUD
- ✅ 게시물 생성/수정/삭제
- ✅ 상태 관리 (draft/published/archived)
- ✅ 이미지 자동 정리 (수정/삭제 시)
- ✅ 검색 및 필터
- ✅ 고정 게시물
- ✅ 조회수 추적

### 🛡️ 보안 & 최적화
- ✅ XSS 방지 (sanitize-html)
- ✅ Row Level Security (RLS)
- ✅ Server Actions (폼 처리)
- ✅ Zod 검증
- ✅ SEO 메타태그
- ✅ sitemap.xml, robots.txt 자동 생성

---

## 🎯 이런 분들께 추천합니다

- ⚡️ **빠른 MVP**가 필요한 스타트업
- 📝 **블로그/포트폴리오**를 만들고 싶은 개발자
- 🚀 **SaaS 제품**을 빠르게 론칭하고 싶은 팀
- 💼 **클라이언트 프로젝트**의 시작점이 필요한 프리랜서

---

## 🚀 빠른 시작

### 1. 보일러플레이트 다운로드

구매 후 제공되는 ZIP 파일을 다운로드하여 압축을 해제하세요.

```bash
cd launch-kit
```

### 2. 패키지 설치

```bash
yarn install
```

### 3. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 입력하세요:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Site URL (로컬 개발)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Supabase 설정 방법:**
1. [Supabase](https://supabase.com)에서 새 프로젝트 생성
2. Project Settings → API에서 URL과 anon key 복사
3. SQL Editor에서 [schema.sql](./docs/supabase/schema.sql) 실행

자세한 내용은 [설치 가이드](./docs/installation.md)를 참조하세요.

### 4. 개발 서버 실행

```bash
yarn dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어보세요!

---

## 📁 프로젝트 구조

```
launch-kit/
├── src/
│   ├── app/
│   │   ├── (auth)/              # 인증 
│   │   │   ├── login/           # 로그인
│   │   │   ├── reset-password/  # 비밀번호 변경
│   │   │   └── signup/          # 회원가입
│   │   ├── actions/             # Server Actions
│   │   │   ├── auth.ts          # 인증 로직
│   │   │   ├── post.ts          # 게시물 CRUD
│   │   │   └── profile.ts       # 프로필 관리
│   │   ├── auth/callback/       # OAuth 콜백
│   │   ├── dashboard/           # 대시보드 (인증 필요)
│   │   │   ├── posts/           # 게시물 관리 (CRUD)
│   │   │   └── settings/        # 프로필 설정
│   │   └── globals.css          # 전역 스타일 + 테마
│   ├── components/
│   │   ├── ui/                  # shadcn/ui 컴포넌트
│   │   ├── layout/              # Sidebar, Header, BottomNav
│   │   ├── dashboard/           # 대시보드 컴포넌트
│   │   ├── providers/           # Context Providers (ThemeProvider)
│   │   ├── tiptap-templates/    # Tiptap 에디터 템플릿
│   │   ├── tiptap-ui/           # Tiptap UI 컴포넌트
│   │   ├── tiptap-ui-primitive/ # Tiptap 기본 UI 요소
│   │   ├── tiptap-node/         # Tiptap 노드 확장
│   │   └── tiptap-icons/        # Tiptap 아이콘
│   ├── lib/
│   │   ├── supabase/            # Supabase 클라이언트
│   │   ├── post-utils.ts        # 게시물 유틸리티
│   │   ├── tiptap-utils.ts      # Tiptap 유틸리티
│   │   └── seo.ts               # SEO 메타데이터
│   ├── hooks/                   # Custom Hooks
│   └── styles/                  # tiptap editor SCSS 스타일 (변수, 애니메이션)
├── public/
│   └── fonts/                   # Pretendard 폰트
└── docs/                        # 개발 문서
```

---

## 🛠️ 기술 스택

### 프론트엔드
- **[Next.js 15.5.4](https://nextjs.org/)** - App Router, Turbopack
- **[React 19.1.0](https://react.dev/)** - 최신 React
- **[TypeScript 5](https://www.typescriptlang.org/)** - Strict 모드
- **[Tailwind CSS v4](https://tailwindcss.com/)** - CSS 변수 기반
- **[shadcn/ui](https://ui.shadcn.com/)** - Radix UI 기반 컴포넌트
- **[Tiptap](https://tiptap.dev/)** - 리치 텍스트 에디터

### 백엔드
- **[Supabase](https://supabase.com/)** - BaaS (Auth + DB + Storage)
- **PostgreSQL** - 데이터베이스
- **Row Level Security** - 데이터 접근 제어
- **Server Actions** - 폼 처리 및 데이터 변경

### 개발 도구
- **[Zod](https://zod.dev/)** - 스키마 검증
- **[sanitize-html](https://www.npmjs.com/package/sanitize-html)** - XSS 방지
- **[next-themes](https://github.com/pacocoursey/next-themes)** - 다크모드
- **[ESLint 9](https://eslint.org/)** - Flat config
- **[Yarn 4 Berry](https://yarnpkg.com/)** - 패키지 매니저

---

## 📚 문서

- [설치 가이드](./docs/installation.md) - Supabase 설정 및 환경 변수
- [커스터마이징 가이드](./docs/customization.md) - 프로젝트를 내 것으로 만들기
- [배포 가이드](./docs/deployment.md) - Vercel 배포 및 프로덕션 설정
- [트러블슈팅](./docs/troubleshooting.md) - 자주 발생하는 문제 해결
- [API 레퍼런스](./docs/api-reference.md) - Server Actions 및 DB 스키마

---

## 🎨 스크린샷

### 대시보드
![Dashboard](docs/screenshots/05-dashboard.png)

### Tiptap 에디터
![Editor](docs/screenshots/08-editor-new.png)

### 설정
![Profile](./docs/screenshots/04-settings.png)

### 라이트모드
![Dark Mode](docs/screenshots/15-light-mode.png)

---

## 🚢 배포

### Vercel 배포 (권장)

1. GitHub에 프로젝트 푸시
2. [Vercel](https://vercel.com/)에서 Import
3. 환경 변수 설정
4. 배포 완료!

자세한 내용은 [배포 가이드](./docs/deployment.md)를 참조하세요.

---

## 🔄 업데이트

이 보일러플레이트는 지속적으로 업데이트됩니다:
- 버그 수정 및 보안 패치
- 새로운 기능 추가
- Next.js 및 React 최신 버전 대응

구매자에게는 **평생 무료 업데이트**가 제공됩니다.

---

## 📝 라이선스

MIT License - 구매 후 자유롭게 사용, 수정, 배포할 수 있습니다!

---

## 🙋 FAQ

### Q: Kakao 로그인은 지원하나요?
**A:** 현재 보일러플레이트는 Google 로그인만 포함되어 있습니다. Kakao 로그인은 사업자 등록이 필요하며, 코드는 주석으로 포함되어 있어 쉽게 추가할 수 있습니다.

### Q: 프로덕션 배포 시 주의사항은?
**A:**
1. `NEXT_PUBLIC_SITE_URL`을 프로덕션 도메인으로 변경
2. Supabase의 Site URL 업데이트
3. Google OAuth Redirect URI 추가

자세한 내용은 [배포 가이드](./docs/deployment.md)를 참조하세요.

### Q: 상업적으로 사용 가능한가요?
**A:** 네! MIT 라이선스로 제공되어 자유롭게 사용, 수정, 배포할 수 있습니다.

### Q: Tiptap 에디터를 커스터마이징하려면?
**A:** `src/components/tiptap-templates/simple/simple-editor.tsx`를 수정하세요. 모듈화된 구조로 되어 있어 확장이 쉽습니다. [커스터마이징 가이드](./docs/customization.md)를 참조하세요.

### Q: 결제 시스템은 포함되어 있나요?
**A:** 현재 버전에는 포함되어 있지 않습니다.

---

## 💬 지원
- 📧 이메일: mignonwhale@gmail.com

---

**Made with ❤️ by [mignonwhale](https://github.com/mignonwhale)**