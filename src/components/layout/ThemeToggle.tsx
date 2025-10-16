'use client'

import * as React from 'react'
import { Moon, Sun, Monitor } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/**
 * ThemeToggle 컴포넌트
 *
 * 다크모드/라이트모드/시스템 테마 선택 드롭다운
 *
 * @example
 * ```tsx
 * <ThemeToggle />
 * ```
 *
 * 기능:
 * - 클릭 시 드롭다운 메뉴 표시 (light / dark / system)
 * - 현재 테마에 따라 아이콘 변경 (Sun/Moon/Monitor)
 * - localStorage에 자동 저장
 * - 새로고침 후에도 테마 유지
 * - 시스템 테마 자동 감지 (system 모드)
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // 마운트 후에만 렌더링 (hydration 불일치 방지)
  React.useEffect(() => {
    setMounted(true)
  }, [])

  // 서버/클라이언트 렌더링 불일치 방지
  if (!mounted) {
    return null
  }

  // 현재 테마에 따른 아이콘 선택
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="테마 선택"
          title="테마 선택"
        >
          <ThemeIcon className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          <Sun className="mr-2 h-4 w-4" />
          <span>라이트</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          <Moon className="mr-2 h-4 w-4" />
          <span>다크</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          <Monitor className="mr-2 h-4 w-4" />
          <span>시스템</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
