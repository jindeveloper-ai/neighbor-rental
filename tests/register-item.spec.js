import { test, expect } from '@playwright/test'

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

test('물품 등록 화면은 모바일 너비를 초과하지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/register')

  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }))
  expect(widths.document).toBeLessThanOrEqual(widths.viewport)
})

test('홈 목록은 Supabase 최신순 데이터와 대체 이미지를 표시한다', async ({
  page,
}) => {
  test.skip(!process.env.VITE_SUPABASE_URL, 'Supabase 테스트 설정이 없습니다.')

  let orderParameter = ''
  await page.route('**/rest/v1/rental_items**', async (route) => {
    orderParameter = new URL(route.request().url()).searchParams.get('order') ?? ''
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          item_id: 'test-new-item',
          item_name: '새로 등록한 공구',
          category_id: 'TOOL',
          description: '최신 등록 물품 테스트',
          daily_price: 3500,
          image_url: 'https://neighbor-rental-test.supabase.co/missing-image.png',
          created_at: '2026-12-17T00:00:00Z',
        },
      ]),
    })
  })
  await page.route('**/missing-image.png', (route) =>
    route.fulfill({ status: 404, body: '' }),
  )

  await page.goto('/')
  const card = page.locator('.nearby-items-grid .rental-card-link')
  await expect(card).toHaveCount(1)
  await expect(card).toContainText('새로 등록한 공구')
  await expect(card.locator('.product-illustration')).toBeVisible()
  expect(orderParameter).toBe('created_at.desc')
})

test('UUID 물품 상세를 조회하고 요금과 희망 목록을 계산한다', async ({
  page,
}) => {
  test.skip(!process.env.VITE_SUPABASE_URL, 'Supabase 테스트 설정이 없습니다.')

  const itemId = 'e1cc1a93-7536-41d1-8438-8a215b70d74c'
  const itemRow = {
    item_id: itemId,
    item_name: 'UUID 테스트 물품',
    category_id: 'TOOL',
    description: 'Supabase 상세 조회 테스트',
    condition: '양호',
    daily_price: 3500,
    image_url: 'https://neighbor-rental-test.supabase.co/item.png',
  }
  await page.route('**/rest/v1/rental_items**', async (route) => {
    const requestUrl = new URL(route.request().url())
    const itemFilter = requestUrl.searchParams.get('item_id')
    if (itemFilter?.startsWith('eq.')) {
      expect(itemFilter).toBe(`eq.${itemId}`)
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(itemFilter?.startsWith('eq.') ? itemRow : [itemRow]),
    })
  })

  await page.goto(`/items/${itemId}`)
  await expect(
    page.getByRole('heading', { name: 'UUID 테스트 물품' }),
  ).toBeVisible()

  const returnDate = new Date()
  returnDate.setDate(returnDate.getDate() + 2)
  const returnDateValue = [
    returnDate.getFullYear(),
    String(returnDate.getMonth() + 1).padStart(2, '0'),
    String(returnDate.getDate()).padStart(2, '0'),
  ].join('-')
  await page.getByLabel('반납 예정일').fill(returnDateValue)
  await expect(page.locator('.rental-estimate strong')).toHaveText('10,500원')

  await page.getByRole('button', { name: '희망 목록 추가' }).click()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
    .toBe(JSON.stringify([itemId]))

  await page.goto('/wishlist')
  await expect(page.getByText('저장한 물품 1개')).toBeVisible()
  await expect(page.getByRole('link', { name: /UUID 테스트 물품/ })).toBeVisible()
})

test('없는 물품 ID는 ITEM_NOT_FOUND와 목록 복귀를 표시한다', async ({
  page,
}) => {
  test.skip(!process.env.VITE_SUPABASE_URL, 'Supabase 테스트 설정이 없습니다.')

  await page.route('**/rest/v1/rental_items**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: 'null',
    }),
  )

  await page.goto('/items/00000000-0000-4000-8000-000000000000')
  await expect(page.locator('.detail-error-code')).toHaveText('ITEM_NOT_FOUND')
  await expect(
    page.getByRole('button', { name: '목록으로 돌아가기' }),
  ).toBeVisible()
})

test('상세 조회 실패 시 재시도할 수 있다', async ({ page }) => {
  test.skip(!process.env.VITE_SUPABASE_URL, 'Supabase 테스트 설정이 없습니다.')

  let attempts = 0
  await page.route('**/rest/v1/rental_items**', async (route) => {
    attempts += 1
    if (attempts === 1) {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'MOCK_FAILURE',
          message: 'temporary failure',
          details: '',
          hint: '',
        }),
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        item_id: '00000000-0000-4000-8000-000000000000',
        item_name: '재시도 성공 물품',
        category_id: 'TOOL',
        description: '재시도 동작 확인',
        condition: '양호',
        daily_price: 1000,
        image_url: 'https://neighbor-rental-test.supabase.co/item.png',
      }),
    })
  })
  await page.route('**/item.png', (route) =>
    route.fulfill({ status: 404, body: '' }),
  )

  await page.goto('/items/00000000-0000-4000-8000-000000000000')
  await expect(page.getByRole('alert')).toContainText('temporary failure')
  await page.getByRole('button', { name: '다시 시도' }).click()
  await expect(
    page.getByRole('heading', { name: '재시도 성공 물품' }),
  ).toBeVisible()
  expect(attempts).toBe(2)
})
