/**
 * 인증 플로우 E2E 테스트
 *
 * 테스트 시나리오:
 * 1. 로그인 페이지 접근
 * 2. 로그인 수행
 * 3. 대시보드 리다이렉트 확인
 * 4. 로그아웃
 *
 * 주의: 실제 테스트 실행 전 테스트용 계정 필요
 */

import { test, expect } from '@playwright/test'

// 테스트용 환경 변수 (.env.test 파일에서 로드)
const TEST_EMAIL = process.env.TEST_EMAIL || 'test@example.com'
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'testpassword123'

test.describe('인증 플로우', () => {
  test.beforeEach(async ({ page }) => {
    // 각 테스트 전에 로그아웃 상태로 초기화
    await page.goto('/')
  })

  test('로그인 페이지 접근 및 UI 확인', async ({ page }) => {
    await page.goto('/login')

    // 페이지 제목 확인
    await expect(page).toHaveTitle(/Launch/i)

    // 로그인 폼 요소 확인
    await expect(page.getByLabel(/이메일/i)).toBeVisible()
    await expect(page.getByLabel(/비밀번호/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /로그인/i })).toBeVisible()

    // 회원가입 링크 확인
    await expect(page.getByRole('link', { name: /회원가입/i })).toBeVisible()
  })

  test('잘못된 이메일 형식으로 로그인 시도 시 에러 표시', async ({ page }) => {
    await page.goto('/login')

    // 잘못된 이메일 입력
    await page.getByLabel(/이메일/i).fill('invalid-email')
    await page.getByLabel(/비밀번호/i).fill('password123')

    // 로그인 버튼 클릭
    await page.getByRole('button', { name: /로그인/i }).click()

    // 에러 메시지 확인 (Zod 검증)
    await expect(page.getByText(/유효한 이메일/i)).toBeVisible()
  })

  test('비밀번호 길이가 짧을 때 에러 표시', async ({ page }) => {
    await page.goto('/login')

    await page.getByLabel(/이메일/i).fill('test@example.com')
    await page.getByLabel(/비밀번호/i).fill('12345') // 6자 미만

    await page.getByRole('button', { name: /로그인/i }).click()

    // 에러 메시지 확인
    await expect(page.getByText(/최소 6자/i)).toBeVisible()
  })

  // 실제 로그인 테스트 (테스트 계정 필요)
  test.skip('유효한 계정으로 로그인 성공', async ({ page }) => {
    await page.goto('/login')

    // 로그인 폼 작성
    await page.getByLabel(/이메일/i).fill(TEST_EMAIL)
    await page.getByLabel(/비밀번호/i).fill(TEST_PASSWORD)

    // 로그인 버튼 클릭
    await page.getByRole('button', { name: /로그인/i }).click()

    // 대시보드로 리다이렉트 확인
    await expect(page).toHaveURL('/dashboard')

    // 대시보드 헤더 확인
    await expect(page.getByText(/대시보드/i)).toBeVisible()
  })

  test('비로그인 상태에서 대시보드 접근 시 로그인 페이지로 리다이렉트', async ({ page }) => {
    // 대시보드 직접 접근 시도
    await page.goto('/dashboard')

    // 로그인 페이지로 리다이렉트 확인
    await expect(page).toHaveURL('/login')
  })

  test('회원가입 페이지 네비게이션', async ({ page }) => {
    await page.goto('/login')

    // 회원가입 링크 클릭
    await page.getByRole('link', { name: /회원가입/i }).click()

    // 회원가입 페이지로 이동 확인
    await expect(page).toHaveURL('/signup')
    await expect(page.getByRole('heading', { name: /회원가입/i })).toBeVisible()
  })

  test('비밀번호 재설정 페이지 네비게이션', async ({ page }) => {
    await page.goto('/login')

    // 비밀번호 찾기 링크 클릭
    await page.getByRole('link', { name: /비밀번호.*찾기/i }).click()

    // 비밀번호 재설정 페이지로 이동 확인
    await expect(page).toHaveURL('/reset-password')
  })

  // 로그아웃 테스트 (로그인 상태 필요)
  test.skip('로그아웃 성공', async ({ page }) => {
    // 먼저 로그인
    await page.goto('/login')
    await page.getByLabel(/이메일/i).fill(TEST_EMAIL)
    await page.getByLabel(/비밀번호/i).fill(TEST_PASSWORD)
    await page.getByRole('button', { name: /로그인/i }).click()
    await expect(page).toHaveURL('/dashboard')

    // 로그아웃 버튼 클릭
    await page.getByRole('button', { name: /로그아웃/i }).click()

    // 로그인 페이지로 리다이렉트 확인
    await expect(page).toHaveURL('/login')
  })
})

test.describe('회원가입 플로우', () => {
  test('회원가입 페이지 UI 확인', async ({ page }) => {
    await page.goto('/signup')

    // 폼 요소 확인
    await expect(page.getByLabel(/이름/i)).toBeVisible()
    await expect(page.getByLabel(/이메일/i)).toBeVisible()
    await expect(page.getByLabel(/비밀번호/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /가입/i })).toBeVisible()
  })

  test('필수 입력값 누락 시 에러 표시', async ({ page }) => {
    await page.goto('/signup')

    // 빈 폼으로 제출 시도
    await page.getByRole('button', { name: /가입/i }).click()

    // 에러 메시지 확인 (최소 하나 이상)
    const errorMessage = page.locator('text=/입력|필수|required/i').first()
    await expect(errorMessage).toBeVisible()
  })
})