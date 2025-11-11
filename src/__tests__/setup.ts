/**
 * Vitest 테스트 환경 설정
 * 모든 테스트 전에 자동으로 실행됩니다
 */

import '@testing-library/jest-dom'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// 각 테스트 후 자동 정리 (메모리 누수 방지)
afterEach(() => {
  cleanup()
})

// 환경 변수 모킹 (테스트용)
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-key'
process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000'

// window.matchMedia 모킹 (다크모드 테스트 등에 필요)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// IntersectionObserver 모킹 (Lazy loading 테스트 등에 필요)
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return []
  }
  unobserve() {}
} as any