# API 레퍼런스

프로젝트에서 사용하는 주요 Server Actions, 유틸리티 함수, 커스텀 훅을 설명합니다.

## Server Actions

### 게시물 (Post)

**파일**: `src/app/actions/post.ts`

#### createPost

새 게시물을 생성합니다.

```tsx
import { createPost } from '@/actions/post'

const formData = new FormData()
formData.append('title', '게시물 제목')
formData.append('content', '<p>HTML 콘텐츠</p>')
formData.append('status', 'draft')

await createPost(formData)
```

**파라미터**:
- `title` (string, 필수): 게시물 제목
- `content` (string, 필수): HTML 형식 콘텐츠
- `status` (string, 선택): `draft` | `published` | `archived` (기본: `draft`)

**리턴**: 생성된 게시물 ID 또는 에러

---

#### updatePost

기존 게시물을 수정합니다.

```tsx
import { updatePost } from '@/actions/post'

await updatePost(postId, formData)
```

**파라미터**:
- `id` (string): 게시물 ID
- `formData`: createPost와 동일

---

#### deletePost

게시물을 삭제합니다 (Storage 이미지도 함께 삭제).

```tsx
import { deletePost } from '@/actions/post'

await deletePost(postId)
```

---

#### uploadImage

Tiptap 에디터에서 이미지를 업로드합니다.

```tsx
import { uploadImage } from '@/actions/post'

const file = new File([blob], 'image.png')
const { url } = await uploadImage(file, postId)
```

**리턴**: `{ url: string }` - Supabase Storage 공개 URL

---

### 인증 (Auth)

**파일**: `src/app/actions/auth.ts`

#### signUp

회원가입을 처리합니다.

```tsx
import { signUp } from '@/actions/auth'

const result = await signUp(formData)
```

**파라미터**:
- `email` (string): 이메일
- `password` (string): 비밀번호
- `fullname` (string, 선택): 사용자 이름

---

#### signIn

로그인을 처리합니다.

```tsx
import { signIn } from '@/actions/auth'

await signIn(formData)
```

---

#### signOut

로그아웃을 처리합니다.

```tsx
import { signOut } from '@/actions/auth'

await signOut()
```

---

### 프로필 (Profile)

**파일**: `src/app/actions/profile.ts`

#### updateProfile

사용자 프로필을 업데이트합니다.

```tsx
import { updateProfile } from '@/actions/profile'

const formData = new FormData()
formData.append('username', '새이름')

await updateProfile(formData)
```

**파라미터**:
- `username` (string): 사용자 이름
- `avatar` (File): 아바타 이미지

---

## 유틸리티 함수

### 게시물 유틸리티

**파일**: `src/lib/post-utils.ts`

#### sanitizeContent

XSS 공격을 방지하며 HTML을 정제합니다.

```tsx
import { sanitizeContent } from '@/lib/post-utils'

const safeHtml = sanitizeContent('<p>사용자 입력</p>')
```

**허용 태그**: `p`, `h1-h6`, `ul`, `ol`, `li`, `img`, `a`, `blockquote`, `code`, `pre`, `strong`, `em` 등

**허용 스타일**: `text-align`, `background-color`, `color`

---

#### generateExcerpt

HTML에서 순수 텍스트를 추출하여 요약을 생성합니다. 게시물 목록에 요약 노출용입니다.

```tsx
import { generateExcerpt } from '@/lib/post-utils'

const excerpt = generateExcerpt('<p>긴 HTML 콘텐츠...</p>', 150)
// "긴 HTML 콘텐츠..."
```

---

### 서버 유틸리티

게시물 관련 로직 중 서버에서만 사용하는 기능을 모아놓았습니다.

**파일**: `src/lib/post-server-utils.ts`

#### generateSlug

제목에서 URL slug를 자동 생성합니다.

```tsx
import { generateSlug } from '@/lib/post-server-utils'

const slug = generateSlug('안녕하세요')
// "post-a3f9b2c1"

const slug2 = generateSlug('Hello World')
// "hello-world-a3f9b2c1"
```

**특징**:
- 한글 제목: `post-{uuid}` 형식
- 영문 제목: `{slug}-{uuid}` 형식
- UUID로 중복 방지

---

#### deleteImage

Storage에서 이미지를 삭제합니다.

```tsx
import { deleteImage } from '@/lib/post-server-utils'

await deleteImage('post-images', ['path/to/image.jpg'])
```

---

#### extractPathFromUrl

Supabase Storage URL에서 경로를 추출합니다.

```tsx
import { extractPathFromUrl } from '@/lib/post-server-utils'

const urls = ['https://xxx.supabase.co/storage/v1/object/public/post-images/abc/img.jpg']
const paths = extractPathFromUrl('post-images', urls)
// ['abc/img.jpg']
```

---

## 커스텀 훅

### useMobile

모바일 디바이스 여부를 감지합니다.

**파일**: `src/hooks/use-mobile.ts`

```tsx
import { useMobile } from '@/hooks/use-mobile'

export default function MyComponent() {
  const isMobile = useMobile()

  return <div>{isMobile ? '모바일' : '데스크톱'}</div>
}
```

**기준**: 화면 너비 768px 이하

---

### useWindowSize

윈도우 크기를 추적합니다.

**파일**: `src/hooks/use-window-size.ts`

```tsx
import { useWindowSize } from '@/hooks/use-window-size'

export default function MyComponent() {
  const { width, height } = useWindowSize()

  return <div>{width} x {height}</div>
}
```

---

## Supabase 클라이언트

### 서버 컴포넌트

**파일**: `src/lib/supabase/server.ts`

```tsx
import { createClient } from '@/lib/supabase/server'

export default async function ServerComponent() {
  const supabase = await createClient()
  const { data } = await supabase.from('posts').select('*')

  return <div>{/* ... */}</div>
}
```

---

### 클라이언트 컴포넌트

**파일**: `src/lib/supabase/client.ts`

```tsx
'use client'

import { createClient } from '@/lib/supabase/client'

export default function ClientComponent() {
  const supabase = createClient()

  const handleClick = async () => {
    const { data } = await supabase.from('posts').select('*')
  }

  return <button onClick={handleClick}>조회</button>
}
```

---

## Tiptap 에디터

### SimplePostEditor

게시물 작성용 Tiptap 에디터 컴포넌트입니다.

**파일**: `src/components/tiptap-templates/simple/simple-editor.tsx`

```tsx
import SimplePostEditor from '@/components/tiptap-templates/simple/simple-editor'

export default function PostEditor() {
  const [content, setContent] = useState('')

  return (
    <SimplePostEditor
      content={content}
      onUpdate={setContent}
      postId="temp-id"  // 이미지 업로드용
    />
  )
}
```

**Props**:
- `content` (string): 초기 HTML 콘텐츠
- `onUpdate` (function): 콘텐츠 변경 시 콜백
- `postId` (string): 이미지 업로드용 게시물 ID
- `editable` (boolean, 기본: true): 편집 가능 여부

---

## 데이터베이스 타입

**파일**: `src/lib/database.types.ts`

Supabase에서 자동 생성된 TypeScript 타입을 제공합니다.

```tsx
import { Database } from '@/lib/database.types'

type Post = Database['public']['Tables']['posts']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']
```

### 타입 업데이트

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/database.types.ts
```

---

## 환경변수

### 클라이언트

```tsx
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 서버 전용

```tsx
const secretKey = process.env.MY_SECRET_KEY
```

**주의**: `NEXT_PUBLIC_` 접두사가 없는 변수는 서버에서만 접근 가능합니다.

---

## 다음 단계

- [커스터마이징 가이드](./customization.md) - 함수 수정 및 확장
- [문제 해결](./troubleshooting.md) - API 관련 오류 해결