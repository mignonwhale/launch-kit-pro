-- =====================================================
-- Supabase Database Setup Script
-- =====================================================
-- 이 스크립트는 Supabase 데이터베이스의 전체 스키마를 설정합니다.
--
-- 실행 방법:
-- 1. Supabase Dashboard > SQL Editor에 붙여넣기
-- 2. 또는 Supabase CLI: supabase db push
--
-- 포함 내용:
-- - profiles, posts, post_images 테이블 생성
-- - Row Level Security (RLS) 정책
-- - 트리거 (자동 프로필 생성, updated_at 갱신)
-- - 인덱스 (성능 최적화)
-- =====================================================

-- =====================================================
-- 1. 프로필 자동 생성 함수 (트리거에서 사용)
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 2. updated_at 자동 갱신 함수 (트리거에서 사용)
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 3. 테이블 생성
-- =====================================================

-- -----------------------------------------------------
-- 3.1 profiles 테이블
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------
-- 3.2 posts 테이블
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  excerpt TEXT,
  slug TEXT UNIQUE NOT NULL,
  view_count INTEGER DEFAULT 0,
  is_pinned BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------
-- 3.3 post_images 테이블
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.post_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------
-- 🔄 post_images 이미지 관리 워크플로우
-- -----------------------------------------------------
-- ⚠️ 중요: RLS 정책 때문에 post_images INSERT는 post 생성 후에만 가능합니다.
--
-- 1. 이미지 업로드 (Tiptap 에디터)
--    - Storage에만 업로드 (post-images bucket)
--    - post_images 테이블에는 INSERT 하지 않음
--    - 이유: post가 아직 존재하지 않아 RLS 정책 위반
--
-- 2. 게시물 생성 (createPostAction)
--    - posts 테이블에 INSERT
--    - content(HTML)에서 이미지 URL 추출
--    - Storage에서 파일 메타데이터 조회
--    - post_images 테이블에 bulk INSERT
--
-- 3. 게시물 수정 (updatePostAction)
--    - content의 이미지 URL과 기존 post_images 비교
--    - 삭제된 이미지: Storage + DB에서 제거
--    - 새로 추가된 이미지: post_images에 INSERT
--
-- 4. 게시물 삭제 (deletePostAction)
--    - posts 삭제 시 post_images는 ON DELETE CASCADE로 자동 삭제
--    - Storage 파일은 deletePostAction에서 명시적으로 삭제
-- -----------------------------------------------------

-- =====================================================
-- 4. 인덱스 생성 (성능 최적화)
-- =====================================================

-- profiles 인덱스
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- posts 인덱스
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON public.posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON public.posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_status ON public.posts(status);

-- post_images 인덱스
CREATE INDEX IF NOT EXISTS idx_post_images_post_id ON public.post_images(post_id);

-- =====================================================
-- 5. Row Level Security (RLS) 활성화
-- =====================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_images ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 6. RLS 정책 생성
-- =====================================================

-- -----------------------------------------------------
-- 6.1 profiles 테이블 RLS 정책
-- -----------------------------------------------------

-- 정책 1: 모든 사용자가 모든 프로필 조회 가능
CREATE POLICY "Public profiles are viewable by everyone"
ON public.profiles
FOR SELECT
USING (true);

-- 정책 2: 본인 프로필만 삽입 가능
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = id);

-- 정책 3: 본인 프로필만 수정 가능
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 정책 4: 본인 프로필만 삭제 가능
CREATE POLICY "Users can delete own profile"
ON public.profiles
FOR DELETE
USING (auth.uid() = id);

-- -----------------------------------------------------
-- 6.2 posts 테이블 RLS 정책
-- -----------------------------------------------------

-- 정책 1: 발행된 게시물은 모두 조회 가능, 본인 게시물은 모든 상태 조회 가능
CREATE POLICY "Published posts are viewable by everyone, own posts always viewable"
ON public.posts
FOR SELECT
USING (status = 'published' OR auth.uid() = author_id);

-- 정책 2: 인증된 사용자가 게시물 생성 가능
CREATE POLICY "Authenticated users can create posts"
ON public.posts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

-- 정책 3: 본인 게시물만 수정 가능
CREATE POLICY "Users can update own posts"
ON public.posts
FOR UPDATE
TO authenticated
USING (auth.uid() = author_id)
WITH CHECK (auth.uid() = author_id);

-- 정책 4: 본인 게시물만 삭제 가능
CREATE POLICY "Users can delete own posts"
ON public.posts
FOR DELETE
TO authenticated
USING (auth.uid() = author_id);

-- -----------------------------------------------------
-- 6.3 post_images 테이블 RLS 정책
-- -----------------------------------------------------

-- 정책 1: 발행된 게시물의 이미지는 모두 조회 가능, 본인 게시물 이미지는 모든 상태 조회 가능
CREATE POLICY "Images of published posts or own posts are viewable"
ON public.post_images
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.posts
    WHERE posts.id = post_images.post_id
    AND (posts.status = 'published' OR posts.author_id = auth.uid())
  )
);

-- 정책 2: 인증된 사용자만 본인 게시물에 이미지 레코드 생성 가능
CREATE POLICY "Users can insert images for own posts"
ON public.post_images
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.posts
    WHERE posts.id = post_images.post_id
    AND posts.author_id = auth.uid()
  )
);

-- 정책 3: 본인 게시물의 이미지만 삭제 가능
CREATE POLICY "Users can delete images from own posts"
ON public.post_images
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.posts
    WHERE posts.id = post_images.post_id
    AND posts.author_id = auth.uid()
  )
);

-- =====================================================
-- 7. 트리거 생성
-- =====================================================

-- 회원가입 시 자동으로 profiles 레코드 생성
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- profiles 테이블 updated_at 자동 갱신
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- posts 테이블 updated_at 자동 갱신
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- post_images 테이블 updated_at 자동 갱신
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.post_images
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- =====================================================
-- 완료!
-- =====================================================
-- 다음 단계:
-- 1. Storage Bucket 생성: post-images (Public)
-- 2. Storage RLS 정책 설정 (아래 참조)
-- =====================================================

-- =====================================================
-- Storage Bucket RLS 정책 (Supabase Dashboard에서 수동 설정 필요)
-- =====================================================
--
-- Bucket 이름: post-images
-- Public: true
-- File Path: {postId}/{fileName}
--
-- ⚠️ 중요: 아래 정책들을 Supabase Dashboard > Storage > post-images > Policies에서 생성하세요
--
-- 정책 1: 모든 사용자가 이미지 조회 가능 (Public bucket)
CREATE POLICY "Public images are accessible to everyone"
ON storage.objects
FOR SELECT
USING (bucket_id = 'post-images');

-- 정책 2: 인증된 사용자만 업로드 가능
CREATE POLICY "Authenticated users can upload images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'post-images');

-- 정책 3: post 작성자만 해당 post의 이미지 삭제 가능
-- 경로 구조: {postId}/{fileName}
-- 경로의 첫 번째 폴더(postId)를 추출하여 posts 테이블의 author_id와 비교
CREATE POLICY "Users can delete images from their own posts"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND (string_to_array(name, '/'))[1] IN (
    SELECT id::text FROM public.posts WHERE author_id = auth.uid()
  )
);

-- 정책 4 (선택사항): post 작성자만 해당 post의 이미지 수정 가능
CREATE POLICY "Users can update images from their own posts"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'post-images'
  AND (string_to_array(name, '/'))[1] IN (
    SELECT id::text FROM public.posts WHERE author_id = auth.uid()
  )
);

-- =====================================================
-- Storage 정책 적용 방법
-- =====================================================
-- 1. Supabase Dashboard > Storage로 이동
-- 2. post-images 버킷 선택
-- 3. "Policies" 탭 클릭
-- 4. "New Policy" 클릭하여 위 정책들을 하나씩 생성
-- 5. 또는 SQL Editor에서 위 CREATE POLICY 문을 직접 실행
-- =====================================================

-- =====================================================
-- Avatars Bucket RLS 정책 (프로필 이미지)
-- =====================================================
--
-- Bucket 이름: avatars
-- Public: true
-- File Path: {profileId}/{fileName}
-- 파일 제한: 최대 2MB, JPG/PNG/GIF/WEBP
--
-- ⚠️ 중요: 아래 정책들을 Supabase Dashboard > Storage > avatars > Policies에서 생성하세요
--
-- 정책 1: 모든 사용자가 아바타 이미지 조회 가능 (Public bucket)
CREATE POLICY "Public avatars are accessible to everyone"
ON storage.objects
FOR SELECT
USING (bucket_id = 'avatars');

-- 정책 2: 인증된 사용자가 본인 프로필 폴더에만 업로드 가능
-- 경로 구조: {profileId}/{fileName}
-- 경로의 첫 번째 폴더(profileId)가 현재 사용자 ID와 일치해야 함
CREATE POLICY "Users can upload their own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (string_to_array(name, '/'))[1] = auth.uid()::text
);

-- 정책 3: 인증된 사용자가 본인 아바타만 삭제 가능
CREATE POLICY "Users can delete their own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (string_to_array(name, '/'))[1] = auth.uid()::text
);

-- 정책 4: 인증된 사용자가 본인 아바타만 수정 가능
CREATE POLICY "Users can update their own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (string_to_array(name, '/'))[1] = auth.uid()::text
);

-- =====================================================
-- Avatars Storage 정책 적용 방법
-- =====================================================
-- 1. Supabase Dashboard > Storage로 이동
-- 2. "New bucket" 클릭
--    - Name: avatars
--    - Public bucket: ✅ 체크
--    - File size limit: 2097152 (2MB)
--    - Allowed MIME types: image/jpeg,image/png,image/gif,image/webp
-- 3. avatars 버킷 선택
-- 4. "Policies" 탭 클릭
-- 5. "New Policy" 클릭하여 위 정책들을 하나씩 생성
-- 6. 또는 SQL Editor에서 위 CREATE POLICY 문을 직접 실행
--
-- 📁 파일 경로 구조:
--    avatars/{userId}/avatar-{timestamp}.png
--    예시: avatars/550e8400-e29b-41d4-a716-446655440000/avatar.png
--
-- 🔒 권한 검증 로직:
--    - 경로에서 userId 추출: (string_to_array(name, '/'))[1]
--    - 현재 로그인 사용자와 비교: auth.uid()::text
--    - 일치하면 업로드/수정/삭제 허용 ✅
-- =====================================================
