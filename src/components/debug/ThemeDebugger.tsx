'use client'

import * as React from 'react'
import { useTheme } from 'next-themes'

/**
 * ThemeDebugger 컴포넌트
 *
 * 시스템 테마 실시간 감지 디버깅용 컴포넌트
 *
 * 사용법:
 * 1. 원하는 페이지에 <ThemeDebugger /> 추가
 * 2. Windows 설정에서 테마 변경
 * 3. 로그와 상태 변화 확인
 */
export function ThemeDebugger() {
  const { theme, systemTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [systemDark, setSystemDark] = React.useState<boolean | undefined>(undefined)
  const [logs, setLogs] = React.useState<string[]>([])

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString('ko-KR')
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev].slice(0, 10))
  }

  React.useEffect(() => {
    setMounted(true)
    addLog('🚀 컴포넌트 마운트됨')
  }, [])

  React.useEffect(() => {
    if (!mounted) return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setSystemDark(mediaQuery.matches)
    addLog(`💡 초기 시스템 테마: ${mediaQuery.matches ? '다크' : '라이트'}`)

    const handleChange = (e: MediaQueryListEvent) => {
      setSystemDark(e.matches)
      addLog(`🎉 시스템 테마 변경 감지! → ${e.matches ? '다크' : '라이트'}`)
    }

    mediaQuery.addEventListener('change', handleChange)
    addLog('✅ 실시간 감지 리스너 등록 완료')

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [mounted])

  React.useEffect(() => {
    if (mounted) {
      addLog(`🔄 next-themes 값 변경됨 - theme: ${theme}, systemTheme: ${systemTheme}, resolvedTheme: ${resolvedTheme}`)
    }
  }, [theme, systemTheme, resolvedTheme, mounted])

  if (!mounted) return null

  return (
    <div className="fixed bottom-4 right-4 z-[9999] w-96 rounded-lg border bg-background p-4 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold">🔍 테마 디버거</h3>
        <button
          onClick={() => setLogs([])}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          로그 지우기
        </button>
      </div>

      <div className="space-y-2 text-xs">
        <div className="rounded bg-accent/50 p-2">
          <div><strong>theme:</strong> <code className="text-primary">{theme}</code></div>
          <div><strong>systemTheme:</strong> <code className="text-primary">{systemTheme}</code></div>
          <div><strong>resolvedTheme:</strong> <code className="text-primary">{resolvedTheme}</code></div>
          <div><strong>브라우저 감지:</strong> <code className="text-primary">{systemDark ? '다크' : '라이트'}</code></div>
        </div>

        <div className="max-h-40 overflow-y-auto rounded bg-muted p-2 font-mono">
          {logs.length === 0 ? (
            <div className="text-muted-foreground">로그 없음</div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="text-[10px] leading-relaxed">
                {log}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-3 rounded bg-accent/30 p-2 text-[10px] text-muted-foreground">
        <strong>테스트:</strong> Windows 설정 → 개인 설정 → 색 → 테마 변경
      </div>
    </div>
  )
}
