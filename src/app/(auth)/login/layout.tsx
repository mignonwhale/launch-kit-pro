import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: '로그인 | launch-kit',
  description: 'launch-kit 보일러플레이트에 로그인하세요. 이메일 또는 소셜 로그인(Google)을 지원합니다.',
  path: '/login',
})

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
