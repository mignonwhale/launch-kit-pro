import sanitizeHtml from 'sanitize-html'

/**
 * 공통 유틸리티 (클라이언트/서버 공용)
 * - sanitizeContent: HTML 정화
 * - generateExcerpt: 요약 생성
 * - extractTextFromHtml: 순수 텍스트 추출
 */

/**
 * HTML 콘텐츠 정화 (XSS 방지)
 * Tiptap 에디터에서 생성된 HTML을 안전하게 정화
 *
 * ✅ 클라이언트/서버 공용 가능
 */
export function sanitizeContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img',
      'h1',
      'h2',
      'iframe',
      'div'  // 유튜브 래퍼 지원
    ]),
    allowedAttributes: {
      a: ['href', 'name', 'target'],
      img: ['src', 'alt', 'width', 'height'],
      iframe: [
        'src',
        'width',
        'height',
        'frameborder',
        'allowfullscreen',
        'title',   // 접근성 향상
        'class'    // 스타일링 지원
        // 'allow' 속성은 보안상 제외 (카메라/마이크 등 민감한 권한 차단)
      ],
      div: ['data-youtube-video', 'class'],  // 유튜브 래퍼 속성
    },
    allowedIframeHostnames: ['www.youtube.com', 'youtube.com'],
    // Blob URL 허용 (이미지 임시 저장용, Server Action에서 실제 URL로 교체됨)
    allowedSchemesByTag: {
      img: ['http', 'https', 'data', 'blob'],  // blob: 프로토콜 허용
    },
  })
}

/**
 * HTML에서 순수 텍스트 추출 후 excerpt 생성
 * @param html - HTML 콘텐츠
 * @param maxLength - 최대 길이 (기본값: 150)
 *
 * ✅ 클라이언트/서버 공용 가능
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
 * HTML에서 순수 텍스트만 추출 (태그 제거)
 * 검증 로직에서 콘텐츠 길이 확인용
 *
 * ✅ 클라이언트/서버 공용 가능
 */
export function extractTextFromHtml(html: string): string {
  const plainText = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  })

  // 연속된 공백을 하나로 정리하고 trim
  return plainText.replace(/\s+/g, ' ').trim()
}

/**
 * HTML에서 이미지 URL 추출
 * @param html - HTML 콘텐츠
 * @returns 이미지 URL 배열 (Storage 경로만, 전체 URL에서 경로 부분 추출)
 *
 * ✅ 클라이언트/서버 공용 가능
 */
export function extractImageUrls(html: string): string[] {
  const imgRegex = /<img[^>]+src="([^">]+)"/g
  const urls: string[] = []
  let match

  while ((match = imgRegex.exec(html)) !== null) {
    const fullUrl = match[1]
    if(fullUrl) {
      // Blob URL은 무시 (임시 URL이므로 DB에 저장하지 않음)
      if (fullUrl.startsWith('blob:')) {
        continue
      }
      urls.push(fullUrl)
    }
  }
  return urls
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

/**
 * HTML에서 Blob URL 추출
 * @param html - HTML 콘텐츠
 * @returns Blob URL 배열
 *
 * ✅ 클라이언트/서버 공용 가능
 */
export function extractBlobUrls(html: string): string[] {
  const imgRegex = /<img[^>]+src="([^">]+)"/g
  const blobUrls: string[] = []
  let match

  while ((match = imgRegex.exec(html)) !== null) {
    const fullUrl = match[1]

    if (fullUrl.startsWith('blob:')) {
      blobUrls.push(fullUrl)
    }
  }

  return blobUrls
}
