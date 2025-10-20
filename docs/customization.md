# 커스터마이징 가이드

프로젝트를 자신만의 스타일로 변경하는 방법을 안내합니다.

## 테마 색상 변경

`src/app/globals.css` 파일의 CSS 변수를 수정합니다.

```css
:root {
  --background: oklch(1 0 0);           /* 라이트 모드 배경 */
  --foreground: oklch(0.145 0 0);       /* 라이트 모드 텍스트 */
  --primary: oklch(0.59 0.24 266);      /* 메인 컬러 */
  /* ... */
}

.dark {
  --background: oklch(0.145 0 0);       /* 다크 모드 배경 */
  --foreground: oklch(0.98 0 0);        /* 다크 모드 텍스트 */
  /* ... */
}
```

> **참고**: Tailwind CSS v4는 OKLCH 색상 공간을 사용합니다.
> [OKLCH 색상 선택기](https://oklch.com)에서 원하는 색상을 찾을 수 있습니다.

---

## 프로젝트 메타데이터

`src/app/layout.tsx`에서 사이트 정보를 수정합니다:

```tsx
export const metadata: Metadata = {
  title: "내 프로젝트",              // 사이트 제목
  description: "프로젝트 설명",       // SEO 설명
}
```

---

## 로고 및 파비콘

- **파비콘**: `src/app/favicon.ico` 교체
- **로고 이미지**: `public/` 폴더에 추가 후 컴포넌트에서 참조

```tsx
import Image from 'next/image'

<Image src="/logo.png" alt="Logo" width={120} height={40} />
```

---

## 레이아웃 수정

### 사이드바 메뉴

`src/components/layout/Sidebar.tsx`:

```tsx
const menuItems = [
  { href: '/dashboard', label: '대시보드', icon: Home },
  { href: '/dashboard/posts', label: '게시물', icon: FileText },
  // 새 메뉴 추가
  { href: '/dashboard/analytics', label: '분석', icon: BarChart },
]
```

### 모바일 하단 네비게이션

`src/components/layout/BottomNav.tsx`:

```tsx
const navItems = [
  { href: '/dashboard', icon: Home, label: 'Home' },
  { href: '/dashboard/posts', icon: FileText, label: 'Posts' },
  // 항목 추가/제거
]
```

---

## Tiptap 에디터 커스터마이징

### 에디터 확장 기능 추가/제거

`src/components/tiptap-templates/simple/simple-editor.tsx`:

```tsx
const extensions = [
  StarterKit,
  Image,
  Link,
  Youtube,
  TextAlign,
  Highlight,
  // 새 확장 추가
  Underline,
]
```

### 툴바 버튼 변경

같은 파일에서 `EditorContent` 위의 툴바 섹션을 수정합니다.

---

## 데이터베이스 테이블 추가

1. Supabase 대시보드 → **SQL Editor**
2. 새 테이블 생성 쿼리 실행:

```sql
CREATE TABLE my_table (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS 활성화
ALTER TABLE my_table ENABLE ROW LEVEL SECURITY;

-- 정책 추가
CREATE POLICY "사용자는 자신의 데이터만 조회" ON my_table
  FOR SELECT USING (auth.uid() = user_id);
```

3. TypeScript 타입 업데이트:

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/database.types.ts
```

---

## 새 페이지 추가

### 1. 라우트 생성

`src/app/(dashboard)/my-page/page.tsx`:

```tsx
export default async function MyPage() {
  return (
    <div>
      <h1>내 페이지</h1>
    </div>
  )
}
```

### 2. Server Action 추가

`src/app/actions/my-action.ts`:

```tsx
'use server'

import { createClient } from '@/lib/supabase/server'

export async function getMyData() {
  const supabase = await createClient()
  const { data } = await supabase.from('my_table').select('*')
  return data
}
```

---

## 환경변수 추가

`.env.local`에 새 변수 추가:

```env
NEXT_PUBLIC_MY_API_KEY=your-key-here
MY_SECRET_KEY=server-only-secret
```

**주의**:
- `NEXT_PUBLIC_` 접두사: 클라이언트에서 접근 가능
- 접두사 없음: 서버 전용 (보안)

코드에서 사용:

```tsx
const apiKey = process.env.NEXT_PUBLIC_MY_API_KEY
const secret = process.env.MY_SECRET_KEY  // 서버에서만 사용
```

---

## shadcn/ui 컴포넌트 추가

새 UI 컴포넌트가 필요한 경우:

```bash
npx shadcn@latest add dropdown-menu
npx shadcn@latest add dialog
npx shadcn@latest add select
```

`src/components/ui/` 폴더에 자동으로 추가됩니다.

---

## 폰트 변경

`src/app/layout.tsx`:

```tsx
import { Inter, Noto_Sans_KR } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })
const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '700']
})

export default function RootLayout({ children }) {
  return (
    <html className={notoSansKR.className}>
      {children}
    </html>
  )
}
```

---

## 다음 단계

- [배포 가이드](./deployment.md) - 프로덕션 배포
- [API 레퍼런스](./api-reference.md) - 함수 및 훅 사용법
- [문제 해결](./troubleshooting.md) - 자주 묻는 질문