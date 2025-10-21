import sanitizeHtml from 'sanitize-html';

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
      'h3',     // 헤딩 레벨 3
      'h4',     // 헤딩 레벨 4
      'iframe',
      'div',     // 유튜브 래퍼 지원
      'input',   // TaskList 체크박스 지원
      'label',   // TaskList 라벨 지원
      'span',    // TaskList 내부 span 지원
      'mark'     // Tiptap Highlight 지원 (하이라이트 텍스트)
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
      // Tiptap TaskList 지원 (XSS 안전: 정적 데이터만 포함)
      ul: ['data-type'],  // taskList 구분용
      li: ['data-checked', 'data-type'],  // 체크 상태 및 타입
      label: [],  // TaskList 라벨 (contenteditable 제외)
      input: ['type', 'checked', 'disabled'],  // 체크박스 (이벤트 핸들러 차단됨)
      span: ['style'],   // Highlight 색상용 (background-color만 허용됨)
      mark: ['data-color', 'style'],  // Tiptap Highlight (CSS 변수 + 색상)
      p: ['style'],      // 문단 정렬 (text-align만 허용됨)
      h1: ['style'],     // 헤딩 정렬
      h2: ['style'],
      h3: ['style'],
      h4: ['style'],
      blockquote: ['style'],  // 인용구 정렬
    },
    allowedIframeHostnames: ['www.youtube.com', 'youtube.com'],
    // Blob URL 허용 (이미지 임시 저장용, Server Action에서 실제 URL로 교체됨)
    allowedSchemesByTag: {
      img: ['http', 'https', 'data', 'blob'],  // blob: 프로토콜 허용
    },
    // XSS 방지: style 속성에서 안전한 CSS 속성만 허용
    allowedStyles: {
      '*': {
        // 텍스트 정렬 (text-align: left|center|right|justify)
        'text-align': [/^(left|center|right|justify)$/],
        // 배경색 (Highlight 확장용, 색상 값 + CSS 변수 허용)
        // ✅ 안전: background-color는 URL 실행 불가 (background-image와 다름)
        'background-color': [/^(#[0-9a-fA-F]{3,6}|rgb\(.*\)|rgba\(.*\)|var\(--[\w-]+\)|transparent)$/],
        // 글자색 (색상 값 + CSS 변수 허용)
        // ✅ 안전: color 속성도 URL 실행 불가
        'color': [/^(#[0-9a-fA-F]{3,6}|rgb\(.*\)|rgba\(.*\)|var\(--[\w-]+\)|inherit)$/],
      },
    },
  })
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
