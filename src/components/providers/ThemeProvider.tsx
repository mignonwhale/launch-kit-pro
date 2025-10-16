'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ThemeProviderProps } from 'next-themes'

/**
 * ThemeProvider 컴포넌트
 *
 * next-themes 라이브러리를 래핑하여 전역 테마(다크모드) 관리 제공
 *
 * @example
 * ```tsx
 * <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
 *   <App />
 * </ThemeProvider>
 * ```
 *
 * 사용법:
 * - 컴포넌트에서 `useTheme()` 훅으로 테마 접근
 * - `theme`: 현재 테마 ('light' | 'dark' | 'system')
 * - `setTheme(theme)`: 테마 변경 함수
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
