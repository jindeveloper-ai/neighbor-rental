import { test, expect } from '@playwright/test'
import {
  installSupabaseGuards,
  mockRentalItems,
} from './support/supabase-mocks.js'

const item = {
  item_id: '20000000-0000-4000-8000-000000000001',
  item_name: '요금 계산 테스트 물품',
  category_id: 'TOOL',
  description: '대여 기간 계산용 공구',
  condition: '양호',
  daily_price: 3500,
  image_url: '',
  created_at: '2026-12-17T00:00:00Z',
}

function addDays(dateValue, days) {
  const [year, month, day] = dateValue.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10)
}

test.beforeEach(async ({ page }) => {
  await installSupabaseGuards(page)
})

test('CI-DETAIL-01 대여 기간이 바뀌면 예상 요금이 갱신된다', async ({
  page,
}) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)

  const startDate = await page.getByLabel('대여 시작일').inputValue()
  const returnDate = page.getByLabel('반납 예정일')
  await returnDate.fill(addDays(startDate, 2))
  await expect(page.locator('.rental-estimate strong')).toHaveText('10,500원')

  await returnDate.fill(addDays(startDate, 4))
  await expect(page.locator('.rental-estimate strong')).toHaveText('17,500원')
})

test('CI-DETAIL-02 최대 30일 대여 요금을 계산한다', async ({ page }) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)

  const startDate = await page.getByLabel('대여 시작일').inputValue()
  await page.getByLabel('반납 예정일').fill(addDays(startDate, 29))

  await expect(page.locator('.rental-estimate strong')).toHaveText('105,000원')
  await expect(page.locator('.rental-days-error')).toHaveCount(0)
})

test('CI-DETAIL-03 반납일이 비었거나 31일이면 요금 계산을 거부한다', async ({
  page,
}) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)

  const startDate = await page.getByLabel('대여 시작일').inputValue()
  const returnDate = page.getByLabel('반납 예정일')

  await returnDate.fill('')
  await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
  await expect(page.locator('.rental-estimate')).toHaveCount(0)

  await returnDate.fill(addDays(startDate, 30))
  await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
  await expect(page.locator('.rental-estimate')).toHaveCount(0)
})

test('CI-DETAIL-04 없는 물품 ID는 오류와 목록 복귀 버튼을 표시한다', async ({
  page,
}) => {
  await mockRentalItems(page, [])
  await page.goto('/items/00000000-0000-4000-8000-000000000000')

  await expect(page.locator('.detail-error-code')).toHaveText('ITEM_NOT_FOUND')
  await expect(
    page.getByRole('button', { name: '목록으로 돌아가기' }),
  ).toBeVisible()
})
