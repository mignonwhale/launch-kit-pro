import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()] as never, // Vite/Vitest 타입 충돌 회피
  css: {
    postcss: {
      plugins: [], // 빈 PostCSS 플러그인 배열 (Tailwind v4 충돌 방지)
    },
  },
  test: {
    // 테스트 환경: jsdom (브라우저 DOM 시뮬레이션)
    environment: 'jsdom',

    // 테스트 파일 패턴 (e2e 폴더 제외)
    include: ['src/__tests__/**/*.test.{ts,tsx}'],
    exclude: ['node_modules', 'e2e'],

    // 테스트 전 실행할 설정 파일
    setupFiles: ['./src/__tests__/setup.ts'],

    // 전역 API 사용 (describe, it, expect 등을 import 없이 사용)
    globals: true,

    // CSS 파일 모킹 (Tailwind PostCSS 충돌 방지)
    css: false,

    // 커버리지 설정
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData',
        '.next/',
      ],
      // 커버리지 목표 (실무 기준)
      thresholds: {
        lines: 50,      // 라인 커버리지 50%
        functions: 50,  // 함수 커버리지 50%
        branches: 50,   // 분기 커버리지 50%
        statements: 50, // 구문 커버리지 50%
      },
    },
  },
  resolve: {
    // Path alias (@/ -> src/)
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})