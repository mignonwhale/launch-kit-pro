import { randomUUID } from 'crypto'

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
