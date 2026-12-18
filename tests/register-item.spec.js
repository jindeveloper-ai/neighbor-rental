import { test, expect } from '@playwright/test'
import {
  installSupabaseGuards,
  loginAsTestUser,
  TEST_USER,
} from './support/supabase-mocks.js'

test.beforeEach(async ({ page }) => {
  await installSupabaseGuards(page)
})

test('비로그인 사용자는 물품 등록 안내를 확인할 수 있다', async ({ page }) => {
  await page.goto('/register')
  await expect(
    page.getByRole('heading', { name: '로그인이 필요합니다' }),
  ).toBeVisible()
  await expect(
    page.getByText('물품 등록은 로그인 후 이용할 수 있습니다.'),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: '로그인하기' })).toHaveAttribute(
    'href',
    '/auth',
  )
})

test('로그인한 사용자는 필수 입력값이 없으면 등록 요청을 보내지 않는다', async ({
  page,
}) => {
  await loginAsTestUser(page)
  await page.goto('/register')

  const apiRequests = []
  page.on('request', (request) => {
    const pathname = new URL(request.url()).pathname
    if (
      pathname.startsWith('/storage/v1/') ||
      pathname.startsWith('/rest/v1/rental_items')
    ) {
      apiRequests.push(pathname)
    }
  })

  await page.getByRole('button', { name: '물품 등록하기' }).click()

  await expect(page.getByText('물품명을 입력해 주세요.')).toBeVisible()
  await expect(page.getByText('카테고리를 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('물품 상태를 선택해 주세요.')).toBeVisible()
  await expect(page.getByText('1일 대여 요금을 입력해 주세요.')).toBeVisible()
  await expect(page.getByText('상세 설명을 입력해 주세요.')).toBeVisible()
  await expect(page.getByRole('alert')).toContainText(
    '물품 이미지를 선택해 주세요.',
  )
  expect(apiRequests).toEqual([])
})

test('로그인한 사용자는 이미지를 올리고 물품 등록을 완료한다', async ({
  page,
}) => {
  await loginAsTestUser(page)
  await page.goto('/register')

  let uploadCount = 0
  let insertedItem
  await page.route('**/storage/v1/object/rental-images/**', async (route) => {
    uploadCount += 1
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ Key: `rental-images/${TEST_USER.id}/test.png` }),
    })
  })
  await page.route('**/rest/v1/rental_items**', async (route) => {
    const requestBody = route.request().postDataJSON()
    insertedItem = Array.isArray(requestBody) ? requestBody[0] : requestBody
    await route.fulfill({ status: 201, body: '' })
  })

  await page.locator('#item-image').setInputFiles({
    name: 'test.png',
    mimeType: 'image/png',
    buffer: Buffer.from('test image'),
  })
  await page.getByLabel('물품명').fill('테스트 전동 드릴')
  await page.getByLabel('카테고리').selectOption('TOOL')
  await page.getByLabel('물품 상태').selectOption('양호')
  await page.getByLabel('1일 대여 요금').fill('3500')
  await page.getByLabel('상세 설명').fill('CI 물품 등록 테스트')
  await page.getByRole('button', { name: '물품 등록하기' }).click()

  await expect(page.getByRole('status')).toContainText(
    '물품이 성공적으로 등록되었습니다.',
  )
  await expect.poll(() => uploadCount).toBe(1)
  await expect.poll(() => insertedItem).toMatchObject({
    item_name: '테스트 전동 드릴',
    category_id: 'TOOL',
    condition: '양호',
    daily_price: 3500,
    description: 'CI 물품 등록 테스트',
    user_id: TEST_USER.id,
  })
  expect(insertedItem.image_url).toContain(
    `https://test-project.supabase.co/storage/v1/object/public/rental-images/${TEST_USER.id}/`,
  )
})
