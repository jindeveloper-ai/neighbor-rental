import { test, expect } from '@playwright/test'
import {
  installSupabaseGuards,
  mockRentalItems,
} from './support/supabase-mocks.js'

const item = {
  item_id: '30000000-0000-4000-8000-000000000001',
  item_name: '희망 목록 테스트 물품',
  category_id: 'TOOL',
  description: '희망 목록 동작 확인용 공구',
  condition: '양호',
  daily_price: 2500,
  image_url: '',
  created_at: '2026-12-17T00:00:00Z',
}

test.beforeEach(async ({ page }) => {
  await installSupabaseGuards(page)
})

test('CI-WISH-01 상세에서 물품을 추가하면 희망 목록에서 확인할 수 있다', async ({
  page,
}) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)
  await page.getByRole('button', { name: '희망 목록 추가' }).click()

  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
    .toBe(JSON.stringify([item.item_id]))

  await page.goto('/wishlist')
  await expect(page.getByText('저장한 물품 1개')).toBeVisible()
  await expect(
    page.getByRole('link', { name: new RegExp(item.item_name) }),
  ).toBeVisible()
})

test('CI-WISH-02 동일 물품은 한 번만 저장된다', async ({ page }) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)
  await page.getByRole('button', { name: '희망 목록 추가' }).click()

  const addedButton = page.getByRole('button', { name: '추가됨' })
  await expect(addedButton).toBeDisabled()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
    .toBe(JSON.stringify([item.item_id]))
})

test('CI-WISH-03 삭제하면 화면과 저장 목록이 즉시 갱신된다', async ({
  page,
}) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)
  await page.getByRole('button', { name: '희망 목록 추가' }).click()
  await page.goto('/wishlist')
  await expect(page.getByText('저장한 물품 1개')).toBeVisible()

  await page.getByRole('button', { name: '삭제' }).click()

  await expect(page.getByText('저장한 물품 0개')).toBeVisible()
  await expect(
    page.getByText('아직 희망 목록에 담긴 물품이 없습니다.'),
  ).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
    .toBe('[]')
})

test('CI-WISH-04 새로고침 후에도 희망 목록이 복원된다', async ({ page }) => {
  await mockRentalItems(page, [item])
  await page.goto(`/items/${item.item_id}`)
  await page.getByRole('button', { name: '희망 목록 추가' }).click()
  await page.goto('/wishlist')
  await expect(page.getByText('저장한 물품 1개')).toBeVisible()

  await page.reload()

  await expect(page.getByText('저장한 물품 1개')).toBeVisible()
  await expect(
    page.getByRole('link', { name: new RegExp(item.item_name) }),
  ).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
    .toBe(JSON.stringify([item.item_id]))
})
