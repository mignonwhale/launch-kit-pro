import { defineConfig, devices } from '@playwright/test'
import * as dotenv from 'dotenv'
import * as path from 'path'

// .env.test 파일 로드 (테스트용 환경 변수)
dotenv.config({ path: path.resolve(__dirname, '.env.test') })

/**
 * Playwright E2E 테스트 설정
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // E2E 테스트 파일 위치
  testDir: './e2e',

  // 병렬 실행 활성화 (빠른 테스트)
  fullyParallel: true,

  // CI 환경에서 .only 사용 금지
  forbidOnly: !!process.env.CI,

  // 실패 시 재시도 횟수 (CI: 2회, 로컬: 0회)
  retries: process.env.CI ? 2 : 0,

  // 워커 수 (CI: 1개, 로컬: CPU 코어 수)
  workers: process.env.CI ? 1 : undefined,

  // 리포터 설정
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'], // 터미널 출력
  ],

  // 모든 테스트 공통 설정
  use: {
    // 테스트 베이스 URL
    baseURL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',

    // 실패 시 스크린샷/비디오/추적 기록
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    // 타임아웃
    actionTimeout: 10 * 1000, // 10초
  },

  // 테스트할 브라우저 프로젝트
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // 필요시 다른 브라우저 추가
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    // 모바일 테스트
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
  ],

  // 개발 서버 자동 실행
  webServer: {
    command: 'yarn dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI, // CI가 아니면 기존 서버 재사용
    timeout: 120 * 1000, // 서버 시작 대기 시간: 2분
  },
})