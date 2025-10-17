import {randomUUID} from 'crypto';
import {createClient} from "@/lib/supabase/server";
import sanitizeHtml from "sanitize-html";

/**
 * 서버 전용 유틸리티
 * - generateSlug: UUID 기반 slug 생성 (crypto 모듈 사용)
 *
 * ⚠️ 서버 전용 (crypto 모듈 사용)
 */

/**
 * Slug 자동 생성 (UUID 기반, 중복 방지)
 * 제목에서 영문/숫자만 추출하여 slug 생성 (한글 제목 대응)
 * @param title - 게시물 제목
 * @returns 유효한 slug 문자열 (형식: `단어-uuid` 또는 `post-uuid`)
 *
 * ⚠️ 서버 전용 (crypto 모듈 사용)
 */
export function generateSlug(title: string): string {
  // 제목을 소문자로 변환
  let slug = title.toLowerCase()

  // 공백을 하이픈으로 변환
  slug = slug.replace(/\s+/g, '-')

  // 영문, 숫자, 하이픈만 남기고 제거 (한글 등 제거)
  slug = slug.replace(/[^a-z0-9-]/g, '')

  // 연속된 하이픈을 하나로
  slug = slug.replace(/-+/g, '-')

  // 앞뒤 하이픈 제거
  slug = slug.replace(/^-|-$/g, '')

  // UUID 생성 (앞 8자리만 사용하여 짧게 유지)
  const uuid = randomUUID().split('-')[0]

  // slug가 비어있거나 너무 짧으면 (한글만 있는 경우)
  if (!slug || slug.length < 2) {
    return `post-${uuid}`
  }

  // 영문/숫자가 있으면 그것을 사용 + UUID
  return `${slug}-${uuid}`
}

/**
 * storage에서 파일 삭제
 * @param bucket
 * @param imagePaths
 */
export async function deleteImage(bucket: string, imagePaths: string[]) {
  const supabase = await createClient();

  const {data, error: deleteError} = await supabase.storage
    .from(bucket)
    .remove(imagePaths);

  if (deleteError) {
    console.error('Failed to delete images from storage:', deleteError);
    return {error: '이미지 삭제에 실패했습니다.'};
  }

  return {error: null};
}

/**
 * storage에서 이미지 경로 조회
 * @param postId
 */
export async function getImagesPathsByPostId(postId: string) {
  const supabase = await createClient();
  const {data: files, error: listError} = await supabase.storage
    .from('post-images')
    .list(postId);

  if (listError) {
    console.error('Failed to get image file list error from storage:', listError);
    return {error: '파일 목록 조회에 실패했습니다.', filePaths: []};
  }

  // 파일 경로 생성 (Storage path: postId/filename)
  const filePaths = files.map(file => `${postId}/${file.name}`);

  return {error: null, filePaths: filePaths};
}

/**
 * HTML에서 순수 텍스트 추출 후 excerpt 생성
 * @param html - HTML 콘텐츠
 * @param maxLength - 최대 길이 (기본값: 150)
 *
 */
export function generateExcerpt(html: string, maxLength: number = 150): string {
  // HTML 태그 모두 제거하고 순수 텍스트만 추출
  const plainText = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  });

  // 연속된 공백을 하나로 정리하고 trim
  const cleaned = plainText.replace(/\s+/g, ' ').trim();

  if (cleaned.length <= maxLength) {
    return cleaned;
  }

  // 최대 길이만큼 자르고 ... 추가
  return cleaned.substring(0, maxLength).trim() + '...';
}

/**
 * url에서 storage path 추출
 *
 * @param {string} bucket - The storage bucket name to match in the URLs.
 * @param {string[]} urls - An array of URLs where storage paths need to be extracted.
 * @return {string[]} An array of extracted storage paths from the provided URLs.
 */
export function extractPathFromUrl(bucket: string, urls: string[]): string[] {
  // Supabase Storage URL 형식: https://<project-ref>.supabase.co/storage/v1/object/public/<bucket>/<path>
  const storagePaths: string[] = [];
  urls.map((url) => {
      const storagePath = url.match(new RegExp(`/${bucket}/(.+)$`));
      if (storagePath != null) {
        storagePaths.push(storagePath[1]);
      }
    }
  );
  return storagePaths;
}