'use server';

import {createClient} from '@/lib/supabase/server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import type {Database} from '@/lib/database.types';
import {extractImageUrls, extractTextFromHtml, generateExcerpt, sanitizeContent} from '@/lib/post-utils';
import {deleteImage, generateSlug, getImagesPathsByPostId} from '@/lib/post-server-utils';
import {MAX_FILE_SIZE} from "@/lib/tiptap-utils";

type Post = Database['public']['Tables']['posts']['Row']
type PostInsert = Database['public']['Tables']['posts']['Insert']
type PostUpdate = Database['public']['Tables']['posts']['Update']
type PostStatus = Database['public']['Tables']['posts']['Row']['status']


/**
 * 게시물 목록 조회
 */
export async function getPosts() {
  const supabase = await createClient();
  // 현재 로그인 사용자 확인
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.', posts: []};
  }

  const {data: posts, error} =
    await supabase
      .from('posts')
      .select('*')
      .eq('author_id', user.id)
      .order('created_at', {ascending: false});

  if (error) {
    console.error('Posts fetch error:', error);
    return {error: '게시물 목록을 불러오는데 실패했습니다.', posts: []};
  }

  return {error: null, posts: posts || []};
}

/**
 * 게시물 조회
 * @param postId
 */
export async function getPost(postId: string) {
  const supabase = await createClient();
  const {data: {user}} = await supabase.auth.getUser();
  if (!user) {
    return {error: '로그인이 필요합니다.', post: null, isAuthor: false};
  }

  const {data: post, error} = await supabase
    .from('posts')
    .select('*')
    .eq('id', postId)
    .single();

  if (error) {
    return {error: '게시물을 불러오는데 실패했습니다.', post: null, isAuthor: false};
  }

  return {error: null, post: post || {}, isAuthor: post.author_id === user.id};
}

/**
 * 게시물 통계 조회
 */
export async function getPostsStats() {
  const supabase = await createClient();
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.', stats: null};
  }

  const {data: posts, error} = await supabase
    .from('posts')
    .select('status')
    .eq('author_id', user.id);

  if (error) {
    console.error('Stats fetch error:', error);
    return {error: '통계를 불러오는데 실패했습니다.', stats: null};
  }

  const stats = {
    total: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    archived: posts.filter((p) => p.status === 'archived').length,
  };

  return {error: null, stats};
}


// Zod 검증 스키마
const createPostSchema = z.object({
  title: z.string().min(1, '제목을 입력해주세요.').max(200, '제목은 200자 이하로 입력해주세요.'),
  content: z.string()
    .refine((val) => extractTextFromHtml(val).length >= 10, {
      message: '내용은 최소 10자 이상이어야 합니다.',
    }),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_pinned: z.enum(['true', 'false']).default('false'),
});

/**
 * 게시물 생성 Server Action
 * - Zod 검증
 * - Supabase에 삽입
 * - 성공 시 게시물 목록으로 리다이렉트
 */
export async function createPostAction(prevState: { error: string | null }, formData: FormData, postId: string, files: File[]) {
  const supabase = await createClient();

  // 현재 로그인 사용자 확인
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.'};
  }

  // formData 안전 추출 (항상 문자열로 변환)
  const rawData = {
    id: postId,
    title: formData.get('title')?.toString() ?? '',
    content: formData.get('content')?.toString() ?? '',
    status: formData.get('status')?.toString() ?? 'draft',
    is_pinned: formData.get('isPinned')?.toString() ?? 'false',
  };

  // Zod 검증
  const validated = createPostSchema.safeParse(rawData);

  if (!validated.success) {
    const errors = z.treeifyError(validated.error);
    return {
      error:
        errors.properties?.title?.errors[0] ||
        errors.properties?.content?.errors[0] ||
        'Invalid input',
    };
  }

  // 검증된 데이터
  const {title, content, status, is_pinned} = validated.data;

  // html 정화(XSS 방지)
  const cleanContent = sanitizeContent(content);
  // 컨텐츠 기반 excerpt 자동 생성
  const excerpt = generateExcerpt(cleanContent);
  // 제목 기반 slug 자동 생성(등록시에만 생성함)
  const slug = generateSlug(title);


  // 이미지 처리
  // 1. HTML에서 이미지 경로 추출
  const newImages = extractImageUrls(cleanContent);
  
  // 2. blob 업로드
  const uploadedUrls: Record<string, string> = {};
  for (const file of files) {
    const {error, url: publicUrl} = await uploadImage(postId, file)
    if(error) {
      console.error(error); //  TODO 파일수정때문에 전체 생성이 막히면 안될듯
    }
    if(publicUrl) {
      uploadedUrls[file.name] = publicUrl;
    }
  }
  // 3. newContent 내 blob URL을 public URL로 교체
  let finalHTML = cleanContent;
  for (const [fileName, url] of Object.entries(uploadedUrls)) {
    finalHTML = finalHTML.replace(
      new RegExp(`blob:[^"']+${fileName}`, 'g'),
      url
    );
  }

  // 4.post 테이블 저장
  const insertData: PostInsert = {
    author_id: user.id,
    title,
    content: finalHTML,
    status,
    is_pinned: is_pinned === 'true',
    slug,
    excerpt: excerpt || null,
    published_at: status === 'published' ? new Date().toISOString() : null,
    ...(postId && {id: postId}), // postId가 있으면 명시적으로 지정
  };
  const {error} = await supabase.from('posts').insert(insertData);
  if (error) {
    console.error('Post creation error:', error);
    return {error: '게시물 생성에 실패했습니다.'};
  }

  // 5. post_images 테이블 저장
  // 새 이미지 insert = publicUrl/ 삭제된 이미지 delete = deleteUrls
  // todo url인지 storage path인지 확인할것 - 우선 url
  if(newImages.length > 0) {
    const imageRecords = newImages.map((imageUrl) => {
      return {
        post_id: postId,
        image_url: imageUrl,
        file_size: null, // todo 필요?
        mime_type: null, // todo 필요?
      };
    });
    const {error: insertError} = await supabase.from('post_images').insert(imageRecords);
    if (insertError) {
      console.error('Failed to insert post_images:', insertError);
    }
  }

  // 캐시 갱신 및 리다이렉트
  revalidatePath('/dashboard/posts');
  redirect('/dashboard/posts');
}


// 아래 업데이트 항목은 전체 교체 기준
const updatePostSchema = z.object({
  id: z.uuid({message: '유효하지 않은 게시물 ID입니다.'}),
  title: z.string().min(1, '제목을 입력해주세요.').max(200, '제목은 200자 이하로 입력해주세요.'),
  content: z.string()
    .refine((val) => extractTextFromHtml(val).length >= 10, {
      message: '내용은 최소 10자 이상이어야 합니다.',
    }),
  status: z.enum(['draft', 'published', 'archived']),
  is_pinned: z.enum(['true', 'false']).default('false'),
});

/**
 * 게시물 수정 Server Action
 */
export async function updatePostAction(prevState: { error: string | null }, formData: FormData, postId: string , oldContent: string, files:File[]) {
  // postId 형식 검증: URL 파라미터에서 직접 오기 때문에, DB 접근 전에 무조건 검증
  const idCheck = z.uuid().safeParse(postId);
  if (!idCheck.success) {
    return {error: '유효하지 않은 게시물 ID입니다.'};
  }
  const supabase = await createClient();

  // 현재 로그인 사용자 확인
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.'};
  }

  // 기존 게시물 조회 (권한 체크 및 published_at 확인용)
  const {data: existingPost, error: fetchError} = await supabase
    .from('posts')
    .select('author_id, status, published_at')
    .eq('id', postId)
    .single();

  if (fetchError || !existingPost) {
    return {error: '게시물을 찾을 수 없습니다.'};
  }

  // 작성자 권한 체크
  if (existingPost.author_id !== user.id) {
    return {error: '게시물을 수정할 권한이 없습니다.'};
  }

  // formData 안전 추출 (항상 문자열로 변환)
  const rawData = {
    id: postId,
    title: formData.get('title')?.toString() ?? '',
    content: formData.get('content')?.toString() ?? '',
    status: formData.get('status')?.toString() ?? 'draft',
    is_pinned: formData.get('isPinned')?.toString() ?? 'false',
  };

  // Zod 검증
  const validated = updatePostSchema.safeParse(rawData);

  if (!validated.success) {
    const errors = z.treeifyError(validated.error);
    return {
      error:
        errors.properties?.title?.errors[0] ||
        errors.properties?.content?.errors[0] ||
        errors.properties?.status?.errors[0] ||
        'Invalid input',
    };
  }

  // 검증된 데이터
  const {title, content, status, is_pinned} = validated.data;

  // html 정화(XSS 방지)
  const cleanNewContent = sanitizeContent(content);
  // excerpt 자동 생성
  const excerpt = generateExcerpt(cleanNewContent);

  // published_at 처리: draft → published 전환 시에만 설정
  let publishedAt = existingPost.published_at;
  if (existingPost.status !== 'published' && status === 'published') {
    publishedAt = new Date().toISOString();
  } else if (status !== 'published') {
    publishedAt = null;
  }

  // 이미지 처리
  // 1. HTML에서 이미지 경로 추출
  const oldImages = extractImageUrls(oldContent);
  const newImages = extractImageUrls(cleanNewContent);

  // 2. blob URL → 실제 파일 매핑
  const blobImages = newImages.filter((src) => src.startsWith('blob:'));
  const deleteUrls = oldImages.filter(
    (src) => !newImages.includes(src) && src.includes('supabase.co')
  );
  // 3️. blob 업로드
  const uploadedUrls: Record<string, string> = {};
  const updateUrls: string[] = [];
  for (const file of files) {
    const {error, url: publicUrl} = await uploadImage(postId, file)
    if(error) {
      console.error(error); //  TODO 파일수정때문에 전체 수정이 막히면 안될듯
    }
    if(publicUrl) {
      uploadedUrls[file.name] = publicUrl;
      updateUrls.push(publicUrl)
    }
  }
  // 4️. newContent 내 blob URL을 public URL로 교체
  let finalHTML = cleanNewContent;
  for (const [fileName, url] of Object.entries(uploadedUrls)) {
    finalHTML = finalHTML.replace(
      new RegExp(`blob:[^"']+${fileName}`, 'g'),
      url
    );
  }
  // 5️. 삭제 대상 이미지 제거
  if (deleteUrls.length > 0) {
    const removePaths = deleteUrls.map((url) =>
      url.split('/storage/v1/object/public/post_image/')[1]
    );
    const {error:deleteError} = await deleteImage(removePaths)
    if(deleteError) {
      console.error(deleteError);
    }
  }
  
  // 6. post 테이블 업데이트
  const updateData: PostUpdate = {
    title,
    content: finalHTML,
    status,
    is_pinned: is_pinned === 'true',
    excerpt: excerpt || null,
    published_at: publishedAt,
  };
  const {error} = await supabase.from('posts').update(updateData).eq('id', postId);

  if (error) {
    console.error('Post update error:', error);
    return {error: '게시물 수정에 실패했습니다.'};
  }

  // 7. post_images 테이블 업데이트
  // 새 이미지 insert = publicUrl/ 삭제된 이미지 delete = deleteUrls
  // todo url인지 storage path인지 확인할것 - 우선 url
  // 생성
   if(updateUrls.length > 0) {
     const imageRecords = updateUrls.map((imageUrl) => {
       return {
         post_id: postId,
         image_url: imageUrl,
         file_size: null, // todo 필요?
         mime_type: null, // todo 필요?
       };
     });
     const {error: insertError} = await supabase.from('post_images').insert(imageRecords);
     if (insertError) {
       console.error('Failed to insert post_images:', insertError);
     }
   }
  // 삭제
  if (deleteUrls.length > 0) {
    const { error: deleteError } = await supabase
      .from('post_images')
      .delete()
      .eq('post_id', postId)
      .in('image_url', deleteUrls)

    if(deleteError) {
      console.error('Failed to delete post_images:', deleteError);
    }
  }

  // 캐시 갱신 및 리다이렉트
  revalidatePath('/dashboard/posts');
  redirect('/dashboard/posts');
}

/**
 * 게시물 삭제 Server Action
 */
export async function deletePost(postId: string) {
  // postId 형식 검증: URL 파라미터에서 직접 오기 때문에, DB 접근 전에 무조건 검증
  const idCheck = z.uuid().safeParse(postId);
  if (!idCheck.success) {
    return {error: '유효하지 않은 게시물 ID입니다.'};
  }

  const supabase = await createClient();

  // 현재 로그인 사용자 확인
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.'};
  }

  // 기존 게시물 조회 (권한 체크 및 published_at 확인용)
  const {data: existingPost, error: fetchError} = await supabase
    .from('posts')
    .select('author_id, status, published_at')
    .eq('id', postId)
    .single();

  if (fetchError || !existingPost) {
    return {error: '게시물을 찾을 수 없습니다.'};
  }

  // 작성자 권한 체크
  if (existingPost.author_id !== user.id) {
    return {error: '게시물을 삭제할 권한이 없습니다.'};
  }

  // 게시물 삭제 전에 post_images에서 이미지 URL 조회 (Storage 정리용)
  const {data: postImages, error: imageFetchError} = await supabase
    .from('post_images')
    .select('image_url')
    .eq('post_id', postId);

  if (imageFetchError) {
    console.error('Failed to fetch post images:', fetchError);
  }

  // 게시물 삭제 (post_images는 ON DELETE CASCADE로 자동 삭제됨)
  const {error} = await supabase.from('posts').delete().eq('id', postId);

  if (error) {
    console.error('Post delete error:', error);
    return {error: '게시물 삭제에 실패했습니다.'};
  }

  // Storage에서 이미지 삭제
  if (postImages && postImages.length > 0) {
    const filePaths = postImages.map((img) => img.image_url);
    const {error: storageError} = await deleteImage(filePaths);
    if (storageError) {
      console.error('Failed to delete images from storage:', storageError);
      // Storage 삭제 실패해도 게시물은 이미 삭제되었으므로 계속 진행
    }
  }

  revalidatePath('/dashboard/posts');
  redirect('/dashboard/posts');
}

/**
 * 이미지 업로드 Server Action
 * - Supabase Storage에 업로드
 * - post_images 테이블에 레코드 생성
 * - Public URL 반환
 * - 경로: /{user_id}/{post_id}/{uuid}.{ext}
 */
export async function uploadImage_old(formData: FormData): Promise<{ url?: string; error?: string }> {
  const supabase = await createClient();

  // 인증 체크
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.'};
  }

  // postId 추출 (필수)
  const postId = formData.get('postId')?.toString();
  if (!postId) {
    return {error: 'postId가 필요합니다.'};
  }

  // 파일 추출
  const file = formData.get('file') as File;
  if (!file) {
    return {error: '파일이 없습니다.'};
  }

  // 파일 타입 검증
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!validTypes.includes(file.type)) {
    return {error: '지원하지 않는 파일 형식입니다. (jpg, png, webp, gif만 가능)'};
  }

  // 파일 크기 검증 (5MB)
  if (file.size > MAX_FILE_SIZE) {
    return {error: '파일 크기는 5MB 이하여야 합니다.'};
  }

  try {
    // 파일명 생성 (UUID + 원본 확장자)
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${user.id}/${postId}/${fileName}`;

    // Supabase Storage 업로드
    const {data, error} = await supabase.storage
      .from('post-images')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      return {error: '이미지 업로드에 실패했습니다.'};
    }

    // Public URL 생성
    const {
      data: {publicUrl},
    } = supabase.storage.from('post-images').getPublicUrl(filePath);

    return {url: publicUrl};
  } catch (error) {
    console.error('Upload error:', error);
    return {error: '이미지 업로드 중 오류가 발생했습니다.'};
  }
}

/**
 * 이미지 업로드 Server Action
 * - Supabase Storage에 업로드
 * - post_images 테이블에 레코드 생성
 * - Public URL 반환
 * - 경로: /{post_id}/{uuid}.{ext}
 */
export async function uploadImage(postId: string, file: File): Promise<{ url?: string; error?: string }> {
  const supabase = await createClient();

  // postId 추출 (필수)
  if (!postId) {
    return {error: 'postId가 필요합니다.'};
  }

  // 파일 추출
  if (!file) {
    return {error: '파일이 없습니다.'};
  }

  // 파일 타입 검증
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!validTypes.includes(file.type)) {
    return {error: '지원하지 않는 파일 형식입니다. (jpg, png, webp, gif만 가능)'};
  }

  // 파일 크기 검증 (5MB)
  if (file.size > MAX_FILE_SIZE) {
    return {error: '파일 크기는 5MB 이하여야 합니다.'};
  }

  try {
    // 파일명 생성 (UUID + 원본 확장자)
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${postId}/${fileName}`;

    // Supabase Storage 업로드
    const {error} = await supabase.storage
      .from('post-images')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      return {error: '이미지 업로드에 실패했습니다.'};
    }

    // Public URL 생성
    const {
      data: {publicUrl},
    } = supabase.storage.from('post-images').getPublicUrl(filePath);

    return {url: publicUrl};
  } catch (error) {
    console.error('Upload error:', error);
    return {error: '이미지 업로드 중 오류가 발생했습니다.'};
  }
}



/**
 * 게시물의 모든 이미지 삭제
 * @param postId - 삭제할 게시물의 ID
 *
 * 사용 시나리오:
 * - 게시물 작성 중 취소 시 (게시물이 아직 생성되지 않음)
 * - 게시물 생성 전 업로드한 이미지들을 정리
 */
export async function deletePostImages(postId: string) {
  const supabase = await createClient();

  // 인증 체크
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    return {error: '로그인이 필요합니다.'};
  }

  try {
    // 게시물 생성 전 취소 : storage 에만 있는 상태
    // postId 폴더 내 모든 파일 목록 조회
    const {error: listError, filePaths} = await getImagesPathsByPostId(user.id, postId);
    if (listError) {
      return {error: listError};
    }

    // 이미지파일이 없으면 성공 처리
    if (!filePaths || filePaths.length === 0) {
      return {success: true};
    }

    const {error: deleteError} = await deleteImage(filePaths);
    if (deleteError) {
      return {error: deleteError};
    }

    return {success: true};

  } catch (error) {
    console.error('Delete images error:', error);
    return {error: '이미지 삭제 중 오류가 발생했습니다.'};
  }
}

