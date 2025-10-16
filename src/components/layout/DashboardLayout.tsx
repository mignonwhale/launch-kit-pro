'use client'

import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BottomNav } from './BottomNav'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div>
      {/* 데스크톱 사이드바 */}
      <Sidebar />

      {/* 메인 컨텐츠 */}
      <div className="lg:pl-64">
        <div className="lg:hidden">
          <Header />
        </div>
        <main className="py-10 pb-24 lg:pb-10">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>

      {/* 모바일 하단 네비게이션 */}
      <BottomNav />
    </div>
  )
}
