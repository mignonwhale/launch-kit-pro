'use server'

import {createClient} from '@/lib/supabase/server'
import {revalidatePath} from 'next/cache'
import {redirect} from 'next/navigation'
import {z} from 'zod'
import type {Database} from '@/lib/database.types'
import {generateExcerpt, generateSlug, sanitizeContent} from '@/lib/post-utils'

type Post = Database['public']['Tables']['posts']['Row']
type PostInsert = Database['public']['Tables']['posts']['Insert']
type PostUpdate = Database['public']['Tables']['posts']['Update']
type PostStatus = Database['public']['Tables']['posts']['Row']['status']


/**
 * 게시물 목록 조회
 */
export async function getPosts() {
  const supabase = await createClient()
  // 현재 로그인 사용자 확인
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '로그인이 필요합니다.', posts: [] }
  }

  const {data: posts, error} =
    await supabase
      .from('posts')
      .select('*')
      .eq('author_id', user.id)
      .order('created_at', {ascending: false})

  if (error) {
    console.error('Posts fetch error:', error)
    return { error: '게시물을 불러오는데 실패했습니다.', posts: [] }
  }

  return { error: null, posts: posts || [] }
}

/**
 * 게시물 통계 조회
 */
export async function getPostsStats() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '로그인이 필요합니다.', stats: null }
  }

  const { data: posts, error } = await supabase
    .from('posts')
    .select('status')
    .eq('author_id', user.id)

  if (error) {
    console.error('Stats fetch error:', error)
    return { error: '통계를 불러오는데 실패했습니다.', stats: null }
  }

  const stats = {
    total: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    archived: posts.filter((p) => p.status === 'archived').length,
  }

  return { error: null, stats }
}


// Zod 검증 스키마
const createPostSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요.').max(200, '제목은 200자 이하로 입력해주세요.'),
  content: z.string()
    .transform((val) => sanitizeContent(val)) // HTML 정화
    .refine((val) => val.length >= 10, {
      message: '내용은 최소 10자 이상이어야 합니다.',
    }),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
})

/**
 * 게시물 생성 Server Action
 * - Zod 검증
 * - Supabase에 삽입
 * - 성공 시 게시물 목록으로 리다이렉트
 */
export async function createPostAction(prevState: { error: string | null}, formData: FormData) {
  console.log("### formData: ", formData); // XXX test code
  const supabase = await createClient()

  // 현재 로그인 사용자 확인
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '로그인이 필요합니다.' }
  }

  // formData 안전 추출 (항상 문자열로 변환)
  const rawData = {
    title: formData.get('title')?.toString() ?? '',
    content: formData.get('content')?.toString() ?? '',
    status: formData.get('status')?.toString() ?? 'draft',
  }

  // Zod 검증
  const validated = createPostSchema.safeParse(rawData)

  if (!validated.success) {
    const errors = z.treeifyError(validated.error)
    return {
      error:
        errors.properties?.title?.errors[0] ||
        errors.properties?.content?.errors[0] ||
        'Invalid input',
    }
  }

  // 검증된 데이터
  const {title, content, status} = validated.data

  // 컨텐츠 기반 excerpt 자동 생성
  const excerpt = generateExcerpt(content)
  // 제목 기반 slug 자동 생성
  const slug = generateSlug(title)

  // DB 삽입 데이터 구성
  const insertData: PostInsert = {
    author_id: user.id,
    title,
    content,
    slug,
    status,
    excerpt: excerpt || null,
    published_at: status === 'published' ? new Date().toISOString() : null,
  }

  // todo storage 이미지 생성?
  // /{post_id}/{uuid}.png/

  const { error } = await supabase.from('posts').insert(insertData)

  if (error) {
    console.error('Post creation error:', error)
    return { error: '게시물 생성에 실패했습니다.' }
  }

  // 캐시 갱신 및 리다이렉트
  revalidatePath('/dashboard/posts')
  redirect('/dashboard/posts')
}


// 아래 업데이트 항목은 전체 교체 기준
const updatePostSchema = z.object({
  id: z.uuid({ message: '유효하지 않은 게시물 ID입니다.' }),
  title: z.string().min(1, '제목을 입력해주세요.').max(200, '제목은 200자 이하로 입력해주세요.'),
  content: z.string()
    .transform((val) => sanitizeContent(val)) // HTML 정화
    .refine((val) => val.length >= 10, {
      message: '내용은 최소 10자 이상이어야 합니다.',
    }),
  status: z.enum(['draft', 'published', 'archived']),
})

/**
 * 게시물 수정 Server Action
 */
export async function updatePost(postId: string, formData: FormData) {
  // postId 형식 검증: URL 파라미터에서 직접 오기 때문에, DB 접근 전에 무조건 검증
  const idCheck = z.uuid().safeParse(postId)
  if (!idCheck.success) {
    return { error: '유효하지 않은 게시물 ID입니다.' }
  }

  const supabase = await createClient()

  // 현재 로그인 사용자 확인
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '로그인이 필요합니다.' }
  }

  // 기존 게시물 조회 (권한 체크 및 published_at 확인용)
  const { data: existingPost, error: fetchError } = await supabase
    .from('posts')
    .select('author_id, status, published_at')
    .eq('id', postId)
    .single()

  if (fetchError || !existingPost) {
    return { error: '게시물을 찾을 수 없습니다.' }
  }

  // 작성자 권한 체크
  if (existingPost.author_id !== user.id) {
    return { error: '게시물을 수정할 권한이 없습니다.' }
  }

  // formData 안전 추출 (항상 문자열로 변환)
  const rawData = {
    id: postId,
    title: formData.get('title')?.toString() ?? '',
    content: formData.get('content')?.toString() ?? '',
    status: formData.get('status')?.toString() ?? 'draft',
  }

  // Zod 검증
  const validated = updatePostSchema.safeParse(rawData)

  if (!validated.success) {
    const errors = z.treeifyError(validated.error)
    return {
      error:
        errors.properties?.title?.errors[0] ||
        errors.properties?.content?.errors[0] ||
        errors.properties?.status?.errors[0] ||
        'Invalid input',
    }
  }

  // 검증된 데이터
  const {title, content, status} = validated.data

  // zod 검증 전 정화한 컨텐츠 기반 excerpt 자동 생성
  const excerpt = generateExcerpt(content)

  // published_at 처리: draft → published 전환 시에만 설정
  let publishedAt = existingPost.published_at
  if (existingPost.status !== 'published' && status === 'published') {
    publishedAt = new Date().toISOString()
  } else if (status !== 'published') {
    publishedAt = null
  }

  const updateData: PostUpdate = {
    title,
    content,
    status,
    excerpt: excerpt || null,
    published_at: publishedAt,
  }

  //  todo 이미지 변경 시 storage도 정리필요
  // - post_images 테이블생성해서 관련 기존 올린 이미지와 새로 올라온 이미지 비교하여 없는건 strage에서 삭제처리 필요
  // DB 테이블: post_images
  // 게시물 저장 시:
  //   새 content에서 <img> src 추출
  // DB 기록과 비교 → 삭제 목록 식별
  // storage.remove(삭제목록)
  // DB에서도 삭제
  
  const { error } = await supabase.from('posts').update(updateData).eq('id', postId)

  if (error) {
    console.error('Post update error:', error)
    return { error: '게시물 수정에 실패했습니다.' }
  }

  revalidatePath('/dashboard/posts')
  redirect('/dashboard/posts')
}

/**
 * 게시물 삭제 Server Action
 */
export async function deletePost(postId: string) {
  // postId 형식 검증: URL 파라미터에서 직접 오기 때문에, DB 접근 전에 무조건 검증
  const idCheck = z.uuid().safeParse(postId)
  if (!idCheck.success) {
    return { error: '유효하지 않은 게시물 ID입니다.' }
  }
  
  const supabase = await createClient()

  // 현재 로그인 사용자 확인
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '로그인이 필요합니다.' }
  }

  // 기존 게시물 조회 (권한 체크 및 published_at 확인용)
  const { data: existingPost, error: fetchError } = await supabase
    .from('posts')
    .select('author_id, status, published_at')
    .eq('id', postId)
    .single()

  if (fetchError || !existingPost) {
    return { error: '게시물을 찾을 수 없습니다.' }
  }

  // 작성자 권한 체크
  if (existingPost.author_id !== user.id) {
    return { error: '게시물을 삭제할 권한이 없습니다.' }
    }

  // TODO: 게시물의 이미지도 Storage에서 삭제
  // content에서 이미지 파싱?


  const { error } = await supabase.from('posts').delete().eq('id', postId)

  if (error) {
    console.error('Post delete error:', error)
    return { error: '게시물 삭제에 실패했습니다.' }
  }

  revalidatePath('/dashboard/posts')
  redirect('/dashboard/posts')
}

/**
 * 이미지 업로드
 */
export async function uploadImage(file: File) {
  // todo
  // 이미지 업로드 단계	역할	기술 요소
  // 1. 이미지 선택	사용자 입력	TipTap + input[type=file]
  // 2. 업로드 요청	파일 전송	fetch / supabase-js / server action (/{post_id}/{uuid}.png
  // 3. 저장	파일 업로드	Supabase Storage
  // 4. 반영	본문 삽입	TipTap setImage
  // 5. 게시물 저장	HTML/JSON 저장	Supabase Table
}

/**
 * 이미지 삭제
 * @param imageUrls
 */
export async function deleteImages(imageUrls: string[]) {

  // todo
  // 이미지 url을 받아 storage에서 삭제



}