# 설치 가이드

Next.js Launch Kit을 구매해 주셔서 감사합니다! 이 문서는 프로젝트를 처음 설치하고 실행하는 방법을 안내합니다.

## 시스템 요구사항

설치 전 다음 소프트웨어가 설치되어 있어야 합니다:

- **Node.js** 18.17 이상 (권장: 20.x LTS)
- **Yarn** 4.9.2 이상 (권장: 최신 버전)
- **Git** (선택사항, 버전 관리용)

### Node.js 설치 확인

```bash
node --version  # v20.x.x 이상
```

Node.js가 없다면 [https://nodejs.org](https://nodejs.org)에서 LTS 버전을 다운로드하세요.

### Yarn 활성화

이 프로젝트는 Yarn Berry (v4)를 사용합니다:

```bash
corepack enable
yarn --version  # 4.9.2 이상
```

---

## 1단계: 프로젝트 압축 해제

구매 후 받은 ZIP 파일을 원하는 위치에 압축 해제합니다:

```bash
# 예시: Windows
C:\dev\my-project\

# 예시: macOS/Linux
~/projects/my-project/
```

압축 해제 후 프로젝트 폴더로 이동:

```bash
cd my-project
```

---

## 2단계: 의존성 설치

프로젝트 루트에서 다음 명령어를 실행하여 필요한 패키지를 설치합니다:

```bash
yarn install
```

> **참고**: 초기 설치는 1-2분 정도 소요될 수 있습니다.

설치가 완료되면 다음과 같은 메시지가 표시됩니다:
```
Done in 45.2s
```

---

## 3단계: Supabase 프로젝트 설정

이 보일러플레이트는 **Supabase**를 백엔드로 사용합니다. 무료로 시작할 수 있습니다.

### 3.1 Supabase 계정 생성

1. [https://supabase.com](https://supabase.com) 접속
2. **Start your project** 클릭하여 회원가입
3. GitHub 또는 이메일로 가입

### 3.2 새 프로젝트 생성

1. Supabase 대시보드에서 **New Project** 클릭
2. 프로젝트 정보 입력:
   - **Name**: 원하는 이름 (예: `my-launch-kit`)
   - **Database Password**: 강력한 비밀번호 생성 (저장 필수!)
   - **Region**: 가까운 지역 선택 (예: Northeast Asia (Seoul))
   - **Pricing Plan**: Free (무료) 선택
3. **Create new project** 클릭
4. 프로젝트 생성까지 약 2분 대기

### 3.3 데이터베이스 스키마 생성

프로젝트가 생성되면 다음 단계를 따릅니다:

1. Supabase 대시보드 좌측 메뉴에서 **SQL Editor** 클릭
2. **New query** 클릭
3. 프로젝트의 `/docs/supabase/schema.sql` 파일 내용을 복사하여 붙여넣기
4. **Run** 버튼 클릭하여 스키마 생성

> **중요**: 스키마 생성이 실패하면 에러 메시지를 확인하고 다시 시도하세요.

성공 시 다음 테이블이 생성됩니다:
- `profiles` - 사용자 프로필
- `posts` - 게시물
- `post_images` - 게시물 이미지

### 3.4 Storage Bucket 생성

이미지 업로드를 위한 Storage를 설정합니다:

1. 좌측 메뉴에서 **Storage** 클릭
2. **Create a new bucket** 클릭
3. 다음 두 개의 bucket 생성:

#### Bucket 1: post-images
- **Name**: `post-images`
- **Public bucket**: ✅ 체크
- **Create bucket** 클릭

#### Bucket 2: avatars
- **Name**: `avatars`
- **Public bucket**: ✅ 체크
- **Create bucket** 클릭

### 3.5 API Keys 복사

1. 좌측 메뉴에서 **Settings** → **API** 클릭
2. 다음 정보를 복사해 둡니다:
   - **Project URL** (예: `https://abcdefgh.supabase.co`)
   - **anon public** key (긴 문자열)

---

## 4단계: 환경변수 설정

프로젝트 루트에 `.env.local` 파일을 생성합니다:

```bash
# Windows
copy .env.example .env.local

# macOS/Linux
cp .env.example .env.local
```

`.env.local` 파일을 열어 다음 값을 입력합니다:

```env
# Supabase 설정
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-public-key-here

# Site URL (소셜 로그인용)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **주의**:
> - `your-project-id`와 `your-anon-key-here`를 3.5 단계에서 복사한 실제 값으로 교체하세요.
> - `.env.local` 파일은 절대 Git에 커밋하지 마세요 (이미 .gitignore에 포함됨).

---

## 5단계: 개발 서버 실행

모든 설정이 완료되었습니다! 개발 서버를 실행합니다:

```bash
yarn dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

### 성공 시 확인사항

- ✅ 메인 페이지가 로드됨
- ✅ `/login` 페이지로 리다이렉트됨
- ✅ 회원가입 페이지가 정상 작동

---

## 6단계: 첫 사용자 생성

1. 브라우저에서 `/signup` 페이지로 이동
2. 이메일과 비밀번호를 입력하여 회원가입
3. 이메일 인증 링크 클릭 (메일함 확인)
4. `/login`에서 로그인
5. 대시보드에 접속 성공!

---

## 문제 해결

### Supabase 연결 실패

**증상**: "Failed to fetch" 또는 "Network error" 발생

**해결 방법**:
1. `.env.local` 파일의 `NEXT_PUBLIC_SUPABASE_URL`과 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`가 정확한지 확인
2. Supabase 프로젝트가 정상적으로 생성되었는지 확인
3. 개발 서버 재시작: `Ctrl+C` 후 `yarn dev` 다시 실행

### 포트 3000이 이미 사용 중

**증상**: "Port 3000 is already in use"

**해결 방법**:
```bash
# 다른 포트로 실행
yarn dev -p 3001
```

### 패키지 설치 오류

**증상**: "Cannot find module" 또는 "Module not found"

**해결 방법**:
```bash
# 캐시 삭제 후 재설치
yarn cache clean
rm -rf node_modules .yarn/cache
yarn install
```

### TypeScript 오류

**증상**: "Type error: ..." 메시지

**해결 방법**:
```bash
# 타입 체크
yarn tsc --noEmit

# .next 폴더 삭제 후 재시작
rm -rf .next
yarn dev
```

---

## 다음 단계

설치가 완료되었습니다! 이제 다음 문서를 참고하여 프로젝트를 커스터마이징하세요:

- [커스터마이징 가이드](./customization.md) - 테마, 레이아웃, 컴포넌트 수정
- [배포 가이드](./deployment.md) - Vercel, Netlify 등에 배포
- [API 레퍼런스](./api-reference.md) - Server Actions 및 Supabase 함수
- [문제 해결](./troubleshooting.md) - 자주 묻는 질문과 해결 방법

---

## 지원

문제가 계속되면 다음 방법으로 문의하세요:

- **이메일**: mignonwhale@gmil.com

즐거운 개발 되세요! 🚀