'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { BottomNav } from './BottomNav'

interface DashboardLayoutProps {
  children: React.ReactNode
}

/**
 * 대시보드 레이아웃
 *
 * 반응형 레이아웃 구성:
 * - 데스크톱 (lg+): 고정 사이드바 + 헤더 없음
 * - 모바일: 헤더 + 드로어 사이드바 + 하단 네비게이션
 *
 * 상태 관리:
 * - sidebarOpen: 모바일 사이드바 열림/닫힘 상태
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div>
      {/* 사이드바 (데스크톱: 고정, 모바일: Sheet 드로어) */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* 메인 컨텐츠 */}
      <div className="lg:pl-64">
        {/* 모바일 헤더 (햄버거 메뉴 포함) */}
        <Header setSidebarOpen={setSidebarOpen} />
        <main className="py-10 pb-24 lg:pb-10">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>

      {/* 모바일 하단 네비게이션 */}
      <BottomNav />
    </div>
  )
}
