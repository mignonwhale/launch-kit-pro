# 문제 해결 가이드

자주 발생하는 문제와 해결 방법을 정리했습니다.

---

## 환경 변수

### Supabase 연결 실패

**증상**: "Failed to fetch" 또는 인증 오류

**해결**:
```bash
# .env.local 확인
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key
```

- Supabase Dashboard → Settings → API에서 정확한 값 복사
- 개발 서버 재시작: `Ctrl+C` → `yarn dev`

---

## Supabase

### RLS 정책 오류

**증상**: "Row Level Security policy violation"

**해결**:

Supabase Dashboard → SQL Editor에서 실행:

```sql
-- 예: posts 테이블 조회 정책
CREATE POLICY "사용자는 자신의 게시물만 조회"
ON posts FOR SELECT
USING (auth.uid() = user_id);
```

`/docs/supabase/schema.sql` 파일의 전체 정책을 재실행하세요.

---

### Storage 업로드 실패

**증상**: "Storage API error" 또는 403 에러

**해결**:

1. Bucket이 Public인지 확인:
   - Storage → Bucket 선택 → **Public bucket** 체크

2. Storage 정책 확인:
```sql
-- post-images bucket 업로드 허용
CREATE POLICY "사용자는 자신의 이미지 업로드 가능"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'post-images' AND auth.uid()::text = (storage.foldername(name))[1]);
```

---

## 빌드 & 배포

### 빌드 실패

**증상**: `yarn build` 에러

**해결**:

```bash
# 타입 체크
yarn tsc --noEmit

# 캐시 삭제
rm -rf .next
yarn build
```

---

### Vercel 배포 후 500 에러

**증상**: 로컬에서는 정상, 배포 후 에러

**해결**:

1. Vercel 환경변수 확인:
   - Settings → Environment Variables
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 설정 확인

2. Vercel 로그 확인:
   - Deployments → 최신 배포 → **Logs** 탭

---

## 이미지 업로드

### Tiptap 에디터 이미지 업로드 실패

**증상**: 이미지 드래그 후 업로드 안 됨

**해결**:

1. Supabase Storage에 `post-images` bucket 생성 확인
2. `.env.local`에 Supabase 설정 확인
3. 브라우저 콘솔에서 에러 메시지 확인
4. Storage 정책 확인 (위 "Storage 업로드 실패" 참고)

---

### 이미지가 상세 페이지에서 보이지 않음

**증상**: 에디터에서는 보이는데 저장 후 안 보임

**해결**:

`sanitizeContent()` 함수가 `<img>` 태그를 허용하는지 확인:

`src/lib/post-utils.ts`:
```tsx
allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', ...]),
allowedAttributes: {
  img: ['src', 'alt', 'width', 'height'],
  // ...
}
```

---

## 인증

### 회원가입 후 이메일 인증 안 됨

**증상**: 이메일이 오지 않음

**해결**:

1. Supabase Dashboard → Authentication → Email Templates
2. **Confirm signup** 템플릿 확인
3. 스팸 메일함 확인
4. 개발 중에는 Supabase Dashboard → Authentication → Users에서 직접 확인 가능

---

### 로그인 후 계속 리다이렉트됨

**증상**: 로그인 성공 후 무한 리다이렉트

**해결**:

미들웨어 또는 `layout.tsx`에서 인증 체크 로직 확인:

```tsx
// 잘못된 예
if (!user) redirect('/login')  // 무한 루프!

// 올바른 예
if (!user && pathname !== '/login') redirect('/login')
```

---

## 다크모드

### 다크모드 깜빡임 (Flash of unstyled content)

**증상**: 페이지 로드 시 라이트 → 다크로 깜빡임

**해결**:

`next-themes`의 `suppressHydrationWarning` 사용:

`src/app/layout.tsx`:
```tsx
<html suppressHydrationWarning>
  <body>
    <ThemeProvider attribute="class" defaultTheme="system">
      {children}
    </ThemeProvider>
  </body>
</html>
```

---

## TypeScript

### 타입 에러

**증상**: "Type error: Property '...' does not exist"

**해결**:

1. Supabase 타입 업데이트:
```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/database.types.ts
```

2. `tsconfig.json` 확인:
```json
{
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## 성능

### 페이지 로딩이 느림

**해결**:

1. Next.js Image 컴포넌트 사용:
```tsx
import Image from 'next/image'
<Image src="/img.jpg" width={800} height={600} alt="..." />
```

2. 동적 import 사용:
```tsx
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Skeleton />
})
```

3. Vercel Analytics로 성능 측정

---

## 개발 도구

### 포트 3000 이미 사용 중

**증상**: "Port 3000 is already in use"

**해결**:

```bash
# 다른 포트 사용
yarn dev -p 3001

# 또는 기존 프로세스 종료 (Windows)
netstat -ano | findstr :3000
taskkill /PID [PID번호] /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

---

### Hot Reload가 작동하지 않음

**해결**:

```bash
# 개발 서버 재시작
# Ctrl+C 후
yarn dev

# 캐시 삭제
rm -rf .next
```

---

## 추가 지원

위 내용으로 해결되지 않으면:

- **이메일**: mignonwhale@gmil.com
- **프로젝트 GitHub Issues** (해당하는 경우)

문의 시 다음 정보를 포함하세요:
- 에러 메시지 전문
- 브라우저 콘솔 로그
- 발생 단계 (설치/개발/배포)
- Node.js 버전 (`node --version`)