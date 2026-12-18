import { test, expect } from '@playwright/test'
import { installSupabaseGuards } from './support/supabase-mocks.js'

const recoveredItem = {
  item_id: '40000000-0000-4000-8000-000000000001',
  item_name: '재시도 성공 물품',
  category_id: 'TOOL',
  description: '목록 재시도 복구 확인',
  condition: '양호',
  daily_price: 1000,
  image_url: '',
  created_at: '2026-12-17T00:00:00Z',
}

test.beforeEach(async ({ page }) => {
  await installSupabaseGuards(page)
})

test('CI-ERR-01 홈 목록 API 실패 후 재시도하면 목록을 표시한다', async ({
  page,
}) => {
  let retryEnabled = false
  let attempts = 0
  await page.route('**/rest/v1/rental_items**', async (route) => {
    attempts += 1
    if (!retryEnabled) {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'MOCK_FAILURE',
          message: 'temporary failure',
        }),
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([recoveredItem]),
    })
  })

  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText(
    '물품 목록을 불러오지 못했습니다',
  )

  retryEnabled = true
  await page.getByRole('button', { name: '다시 시도' }).click()

  await expect(
    page.getByRole('link', { name: '재시도 성공 물품 상세 보기' }),
  ).toBeVisible()
  expect(attempts).toBeGreaterThan(1)
})

test('CI-ERR-02 상세 API 실패 후 재시도하면 물품을 표시한다', async ({
  page,
}) => {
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
        }),
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(recoveredItem),
    })
  })

  await page.goto(`/items/${recoveredItem.item_id}`)
  await expect(page.getByRole('alert')).toContainText('temporary failure')
  await page.getByRole('button', { name: '다시 시도' }).click()

  await expect(
    page.getByRole('heading', { name: recoveredItem.item_name }),
  ).toBeVisible()
  expect(attempts).toBe(2)
})
