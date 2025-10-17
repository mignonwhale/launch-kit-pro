import type { Metadata } from 'next'
import { createMetadata } from '@/lib/seo'

export const metadata: Metadata = createMetadata({
  title: '회원가입 | launch-kit',
  description: 'launch-kit 보일러플레이트에 가입하세요. 빠르고 안전한 회원가입을 제공합니다.',
  path: '/signup',
})

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
