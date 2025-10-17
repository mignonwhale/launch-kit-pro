import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CheckCircle, Zap, Shield, Code2, Palette, Database } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            2주 만에 MVP를 출시하세요
          </h1>
          <p className="mt-6 text-lg text-muted-foreground sm:text-xl md:text-2xl">
            Next.js 15 + Supabase 기반 풀스택 보일러플레이트
            <br />
            인증, 대시보드, CRUD가 이미 준비되어 있습니다
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/signup">데모 체험하기</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full sm:w-auto"
            >
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=mignonwhale@gmail.com&su=[launch-kit]%20문의사항&body=안녕하세요,%20launch-kit에%20대해%20문의드립니다."
                target="_blank"
                rel="noopener noreferrer"
              >
                문의하기
              </a>
            </Button>
          </div>

          {/* Tech Stack Badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
            <span className="rounded-full border px-3 py-1">Next.js 15</span>
            <span className="rounded-full border px-3 py-1">React 19</span>
            <span className="rounded-full border px-3 py-1">Supabase</span>
            <span className="rounded-full border px-3 py-1">TypeScript</span>
            <span className="rounded-full border px-3 py-1">Tailwind v4</span>
            <span className="rounded-full border px-3 py-1">shadcn/ui</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t bg-muted/50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              이미 준비된 핵심 기능들
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              반복적인 보일러플레이트 코드 작성에 시간을 낭비하지 마세요
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">완벽한 인증 시스템</h3>
              <p className="mt-2 text-muted-foreground">
                이메일 + 소셜 로그인 (Google), 비밀번호 재설정, 쿠키 기반 세션 관리
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Code2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Tiptap 리치 에디터</h3>
              <p className="mt-2 text-muted-foreground">
                이미지 업로드, 유튜브 임베딩, 링크 삽입 등 모든 기능이 통합된 에디터
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Database className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Supabase 통합</h3>
              <p className="mt-2 text-muted-foreground">
                PostgreSQL + Auth + Storage가 모두 연동되어 있고 RLS 정책도 설정됨
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Palette className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">세련된 UI</h3>
              <p className="mt-2 text-muted-foreground">
                shadcn/ui 기반 컴포넌트, 다크모드, 반응형 디자인이 모두 적용됨
              </p>
            </div>

            {/* Feature 5 */}
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Server Actions</h3>
              <p className="mt-2 text-muted-foreground">
                API Route 없이 서버 함수로 직접 처리, Zod 검증, 자동 revalidation
              </p>
            </div>

            {/* Feature 6 */}
            <div className="rounded-lg border bg-card p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">프로덕션 준비 완료</h3>
              <p className="mt-2 text-muted-foreground">
                TypeScript strict 모드, ESLint, 에러 처리, 로딩 상태 모두 구현됨
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack Detail Section */}
      <section className="border-t py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              최신 기술 스택
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              2025년 최신 버전으로 구성된 검증된 기술 스택
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-lg border bg-card p-6">
                <h3 className="mb-4 text-lg font-semibold">Frontend</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Next.js 15 (App Router, Turbopack)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    React 19
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    TypeScript 5 (Strict Mode)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Tailwind CSS v4
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    shadcn/ui + Radix UI
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <h3 className="mb-4 text-lg font-semibold">Backend & Tools</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Supabase (Auth + DB + Storage)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    PostgreSQL + Row Level Security
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Server Actions (API Route 불필요)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Tiptap Editor (이미지, 유튜브 등)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    SEO 최적화 (Sitemap, OG 태그)
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Built with Next.js 15 + Supabase by{' '}
            <a
              href="mailto:mignonwhale@gmail.com"
              className="font-medium text-foreground hover:underline"
            >
              mignonwhale
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
