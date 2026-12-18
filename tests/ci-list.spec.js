import { test, expect } from '@playwright/test'
import {
  installSupabaseGuards,
  mockRentalItems,
} from './support/supabase-mocks.js'

const items = [
  {
    item_id: '10000000-0000-4000-8000-000000000001',
    item_name: '최신 전동 드릴 세트',
    category_id: 'TOOL',
    description: '가정용 수리 공구',
    condition: '양호',
    daily_price: 3500,
    image_url: '',
    created_at: '2026-12-17T00:00:00Z',
  },
  {
    item_id: '10000000-0000-4000-8000-000000000002',
    item_name: '캠핑용 드릴 정리 가방',
    category_id: 'CAMPING',
    description: '드릴을 보관하는 캠핑 장비',
    condition: '양호',
    daily_price: 2000,
    image_url: '',
    created_at: '2026-12-16T00:00:00Z',
  },
  {
    item_id: '10000000-0000-4000-8000-000000000003',
    item_name: '무선 전동 드릴',
    category_id: 'TOOL',
    description: '배터리 포함 공구 세트',
    condition: '새 상품 수준',
    daily_price: 5000,
    image_url: '',
    created_at: '2026-12-15T00:00:00Z',
  },
]

test.beforeEach(async ({ page }) => {
  await installSupabaseGuards(page)
})

test('CI-LIST-01 물품 목록을 최신순으로 표시한다', async ({ page }) => {
  const requests = await mockRentalItems(page, items)

  await page.goto('/')

  const cards = page.locator('.nearby-items-grid .rental-card-link')
  await expect(cards).toHaveCount(3)
  await expect(cards.nth(0)).toContainText('최신 전동 드릴 세트')
  await expect(cards.nth(1)).toContainText('캠핑용 드릴 정리 가방')
  await expect(cards.nth(2)).toContainText('무선 전동 드릴')
  expect(requests.some((request) => request.order === 'created_at.desc')).toBe(
    true,
  )
})

test('CI-LIST-02 빈 물품 목록 안내를 표시한다', async ({ page }) => {
  await mockRentalItems(page, [])

  await page.goto('/')

  await expect(page.getByRole('status')).toHaveText('등록된 물품이 없습니다.')
})

test('CI-LIST-03 물품명 검색 결과만 표시한다', async ({ page }) => {
  await mockRentalItems(page, items)
  await page.goto('/')
  await page.getByRole('searchbox', { name: '찾는 물건 이름' }).fill('무선')
  await page.getByRole('button', { name: '검색' }).click()

  const cards = page.locator('.nearby-items-grid .rental-card-link')
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('무선 전동 드릴')
})

test('CI-LIST-04 검색 결과가 없으면 안내를 표시한다', async ({ page }) => {
  await mockRentalItems(page, items)
  await page.goto('/')
  await page
    .getByRole('searchbox', { name: '찾는 물건 이름' })
    .fill('존재하지 않는 물품')
  await page.getByRole('button', { name: '검색' }).click()

  await expect(page.getByRole('status')).toHaveText(
    '검색 조건에 맞는 물품이 없습니다.',
  )
})

test('CI-LIST-05 카테고리와 검색 조건을 함께 적용한다', async ({ page }) => {
  await mockRentalItems(page, items)
  await page.goto('/')
  await page.getByRole('searchbox', { name: '찾는 물건 이름' }).fill('드릴')
  await page.getByRole('button', { name: '검색' }).click()
  await page
    .getByRole('group', { name: '카테고리 선택' })
    .getByRole('button', { name: '공구', exact: true })
    .click()

  const cards = page.locator('.nearby-items-grid .rental-card-link')
  await expect(cards).toHaveCount(2)
  await expect(
    page.getByRole('link', { name: '최신 전동 드릴 세트 상세 보기' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: '무선 전동 드릴 상세 보기' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: '캠핑용 드릴 정리 가방 상세 보기' }),
  ).toHaveCount(0)
})

test('CI-LIST-06 물품 카드를 누르면 상세 페이지로 이동한다', async ({
  page,
}) => {
  const [item] = items
  await mockRentalItems(page, items)

  await page.goto('/')
  await page.getByRole('link', { name: '최신 전동 드릴 세트 상세 보기' }).click()

  await expect(page).toHaveURL(`/items/${item.item_id}`)
  await expect(
    page.getByRole('heading', { name: item.item_name }),
  ).toBeVisible()
})
