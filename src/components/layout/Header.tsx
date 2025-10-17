'use client'

import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  setSidebarOpen: (open: boolean) => void
}

/**
 * 모바일 헤더 컴포넌트
 *
 * 기능:
 * - 햄버거 메뉴 버튼 (사이드바 열기)
 * - 다크모드 토글
 *
 * Props:
 * - setSidebarOpen: 사이드바 열림/닫힘 상태를 변경하는 함수
 */
export function Header({ setSidebarOpen }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b bg-background px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 items-center">
        {/* 햄버거 메뉴 버튼 (모바일만) */}
        <Button
          variant="ghost"
          size="icon"
          className="-m-2.5 lg:hidden"
          onClick={() => setSidebarOpen(true)}
          aria-label="사이드바 열기"
        >
          <Menu className="h-6 w-6" />
        </Button>

        <div className="flex flex-1" />

        {/* 사용자 정보 영역 */}
        <div className="flex items-center gap-x-2 lg:gap-x-4">
          <ThemeToggle />
          {/* TODO: 사용자 프로필 드롭다운 추가 */}
        </div>
      </div>
    </header>
  )
}
