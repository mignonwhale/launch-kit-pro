import sanitizeHtml from 'sanitize-html'
import { randomUUID } from 'crypto'

/**
 * HTML 콘텐츠 정화 (XSS 방지)
 * Tiptap 에디터에서 생성된 HTML을 안전하게 정화
 */
export function sanitizeContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'iframe']),
    allowedAttributes: {
      a: ['href', 'name', 'target'],
      img: ['src', 'alt', 'width', 'height'],
      iframe: ['src', 'width', 'height', 'frameborder', 'allowfullscreen'],
    },
    allowedIframeHostnames: ['www.youtube.com', 'youtube.com'],
  })
}

/**
 * HTML에서 순수 텍스트 추출 후 excerpt 생성
 * @param html - HTML 콘텐츠
 * @param maxLength - 최대 길이 (기본값: 150)
 */
export function generateExcerpt(html: string, maxLength: number = 150): string {
  // HTML 태그 모두 제거하고 순수 텍스트만 추출
  const plainText = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  })

  // 연속된 공백을 하나로 정리하고 trim
  const cleaned = plainText.replace(/\s+/g, ' ').trim()

  if (cleaned.length <= maxLength) {
    return cleaned
  }

  // 최대 길이만큼 자르고 ... 추가
  return cleaned.substring(0, maxLength).trim() + '...'
}

/**
 * Slug 자동 생성 (UUID 기반, 중복 방지)
 * 제목에서 영문/숫자만 추출하여 slug 생성 (한글 제목 대응)
 * @param title - 게시물 제목
 * @returns 유효한 slug 문자열 (형식: `단어-uuid` 또는 `post-uuid`)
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
