import type { Metadata } from 'next'

/**
 * SEO 관련 상수 및 유틸리티
 */

// 사이트 기본 정보
export const SITE_NAME = '[launch-kit] Next.js + Supabase 보일러플레이트'
export const SITE_DESCRIPTION =
  'Next.js 15 + Supabase 조합의 관리자 대시보드 보일러플레이트. 인증, 게시물 관리, Tiptap 에디터, 다크모드를 포함한 풀스택 템플릿.'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
export const SITE_KEYWORDS = [
  'Next.js',
  'Supabase',
  'React',
  'TypeScript',
  '보일러플레이트',
  'SaaS 템플릿',
  '관리자 대시보드',
  'Tiptap',
  '다크모드',
  'Server Actions',
  'shadcn/ui',
]

// Open Graph 이미지 (추후 실제 이미지 경로로 변경)
export const OG_IMAGE = `${SITE_URL}/og-image.png`

// 작성자 정보
export const SITE_AUTHOR = {
  name: 'mignonwhale',
  url: SITE_URL,
}

/**
 * 기본 메타데이터 생성 함수
 */
export function createMetadata({
  title,
  description = SITE_DESCRIPTION,
  keywords = SITE_KEYWORDS,
  ogImage = OG_IMAGE,
  path = '',
}: {
  title: string
  description?: string
  keywords?: string[]
  ogImage?: string
  path?: string
}): Metadata {
  const url = `${SITE_URL}${path}`

  return {
    title,
    description,
    keywords,
    authors: [{ name: SITE_AUTHOR.name, url: SITE_AUTHOR.url }],
    creator: SITE_AUTHOR.name,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      url,
      title,
      description,
      siteName: SITE_NAME,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
      creator: '@launch_kit', // 실제 트위터 계정으로 변경
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}
