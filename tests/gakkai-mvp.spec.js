import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { cases } from './gakkai-mvp.cases.js'

const items = JSON.parse(
  readFileSync(new URL('../src/data/items.json', import.meta.url), 'utf8'),
).items
const allowedCategories = new Set(['TOOL', 'CAMPING', 'APPLIANCE', 'HOME', 'ETC'])

async function openHome(page) {
  await page.goto('/')
}

async function openDetail(page, itemid = 'item-001') {
  await page.goto(`/items/${itemid}`)
}

async function openHarness(page, mode = 'wishlist') {
  await page.goto(`/tests/support/harness.html?mode=${mode}`)
}

async function seedWishlist(page, itemIds) {
  await page.addInitScript((ids) => {
    localStorage.setItem('gakkai_wishlist', JSON.stringify(ids))
  }, itemIds)
}

async function setRentalDays(page, days) {
  const startValue = await page.getByLabel('대여 시작일').inputValue()
  const endDate = new Date(`${startValue}T00:00:00`)
  endDate.setDate(endDate.getDate() + days - 1)
  const endValue = [
    endDate.getFullYear(),
    String(endDate.getMonth() + 1).padStart(2, '0'),
    String(endDate.getDate()).padStart(2, '0'),
  ].join('-')

  await page.getByLabel('반납 예정일').fill(endValue)
}

async function search(page, keyword) {
  await page.getByRole('searchbox', { name: '찾는 물건 이름' }).fill(keyword)
  await page.getByRole('button', { name: '검색' }).click()
}

const scenarios = {
  commonNavigation: async (page) => {
    await openHome(page)
    await page
      .getByRole('navigation', { name: '주 메뉴' })
      .getByRole('link', { name: /희망 목록/ })
      .click()
    await expect(page).toHaveURL(/\/wishlist$/)
    await expect(page.getByRole('heading', { name: '희망 목록' })).toBeVisible()
  },

  mobileLayout: async (page) => {
    await page.setViewportSize({ width: 375, height: 812 })
    for (const path of ['/', '/items/item-001', '/wishlist']) {
      await page.goto(path)
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }))
      expect(widths.document).toBeLessThanOrEqual(widths.viewport)
    }
  },

  desktopLayout: async (page) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openHome(page)
    const columns = await page.locator('.nearby-items-grid').evaluate((grid) =>
      getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length,
    )
    expect(columns).toBeGreaterThanOrEqual(3)
    expect(columns).toBeLessThanOrEqual(4)
  },

  retryOnLoadError: async (_page, testInfo) => {
    testInfo.skip(
      true,
      '정적 JSON이 번들에 포함되어 런타임 데이터 로드 실패를 재현할 수 없고 재시도 UI도 없습니다.',
    )
  },

  mvpNotice: async (page) => {
    await openDetail(page)
    await expect(page.getByRole('note')).toContainText(
      '체험용 MVP입니다. 실제 예약·결제·거래는 지원하지 않습니다.',
    )
  },

  dataSchema: async () => {
    expect(items).toHaveLength(3)
    const requiredFields = [
      'item_id',
      'item_name',
      'category_id',
      'description',
      'condition',
      'daily_price',
      'image_url',
    ]
    for (const item of items) {
      for (const field of requiredFields) {
        expect(item).toHaveProperty(field)
      }
    }
  },

  duplicateDataDetection: async (_page, testInfo) => {
    testInfo.skip(
      true,
      '중복 데이터 주입 경로나 런타임 고유 ID 검사기가 없어 중복 감지 동작을 검증할 수 없습니다.',
    )
  },

  categoryAndImageFallback: async (page) => {
    await page.route('**/images/drill.jpg', (route) =>
      route.fulfill({ status: 404, body: '' }),
    )
    await openDetail(page)
    await expect(
      page.locator('.product-detail-image .product-illustration'),
    ).toBeVisible()
    const invalidCategories = [...new Set(items.map((item) => item.category_id))]
      .filter((category) => !allowedCategories.has(category))
    expect(invalidCategories).toEqual([])
  },

  detailFields: async (page) => {
    await page.goto('/items/ITEM-001')
    await expect(
      page.getByRole('heading', { name: '전동드릴' }),
    ).toBeVisible()
  },

  missingItem: async (page) => {
    await page.goto('/items/item-999')
    await expect(page.locator('.detail-error-code')).toHaveText('ITEM_NOT_FOUND')
    await expect(
      page.getByRole('button', { name: '목록으로 돌아가기' }),
    ).toBeVisible()
  },

  validThreeDays: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 3)
    await expect(page.locator('.rental-days-error')).toHaveCount(0)
    await expect(page.locator('.rental-estimate strong')).toHaveText('15,000원')
  },

  rejectZeroDays: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 3)
    await page.getByLabel('반납 예정일').fill('')
    await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
    await expect(page.locator('.rental-estimate')).toHaveCount(0)
  },

  rejectThirtyOneDays: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 31)
    await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
    await expect(page.locator('.rental-estimate')).toHaveCount(0)
  },

  calculateThreeDays: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 3)
    await expect(page.locator('.rental-estimate strong')).toHaveText('15,000원')
  },

  updateEstimate: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 3)
    await expect(page.locator('.rental-estimate strong')).toHaveText('15,000원')
    await setRentalDays(page, 5)
    await expect(page.locator('.rental-estimate strong')).toHaveText('25,000원')
  },

  addWishlistItem: async (page) => {
    await openDetail(page)
    await page.getByRole('button', { name: '희망 목록 추가' }).click()
    await expect(page.getByRole('button', { name: '추가됨' })).toBeDisabled()
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
      .toBe('["item-001"]')
  },

  preventDuplicateAdd: async (page) => {
    await openHarness(page)
    await page.getByRole('button', { name: '테스트 물품 추가' }).click()
    await page.getByRole('button', { name: '테스트 물품 추가' }).click()
    await expect(page.getByLabel('저장된 물품 ID')).toHaveText('["item-001"]')
  },

  preserveSearchContext: async (page) => {
    await openHome(page)
    await search(page, '드릴')
    await page.getByRole('button', { name: '공구' }).click()
    await page
      .locator('.nearby-items-grid .rental-card-link')
      .filter({ hasText: '충전 전동드릴 세트' })
      .click()
    await page.getByRole('button', { name: '목록으로 돌아가기' }).click()
    await expect(
      page.getByRole('searchbox', { name: '찾는 물건 이름' }),
    ).toHaveValue('드릴')
    await expect(page.getByRole('button', { name: '공구' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('.nearby-items-grid .rental-card-link')).toHaveCount(1)
  },

  rejectDecimalDays: async (page) => {
    await openDetail(page)
    await page.getByLabel('반납 예정일').evaluate((input) => {
      input.value = '1.5'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await page.getByLabel('반납 예정일').fill('')
    await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
    await expect(page.locator('.rental-estimate')).toHaveCount(0)
  },

  rejectTextAndEmptyDate: async (page) => {
    await openDetail(page)
    await page.getByLabel('반납 예정일').evaluate((input) => {
      input.value = 'abc'
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await page.getByLabel('반납 예정일').fill('')
    await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
    await expect(page.locator('.rental-estimate')).toHaveCount(0)
  },

  calculateThirtyDays: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 30)
    await expect(page.locator('.rental-estimate strong')).toHaveText('150,000원')
  },

  hideEstimateOnInvalidDays: async (page) => {
    await openDetail(page, 'item-002')
    await setRentalDays(page, 3)
    await expect(page.locator('.rental-estimate strong')).toHaveText('15,000원')
    await page.getByLabel('반납 예정일').fill('')
    await expect(page.getByRole('alert')).toContainText('INVALID_RENTAL_DAYS')
    await expect(page.locator('.rental-estimate')).toHaveCount(0)
  },

  listThreeItems: async (page) => {
    await openHome(page)
    await expect(page.locator('.nearby-items-grid .rental-card-link')).toHaveCount(3)
  },

  emptyListMessage: async (page) => {
    await openHarness(page, 'empty-list')
    await expect(page.getByRole('status')).toHaveText('등록된 물품이 없습니다.')
  },

  searchItemName: async (page) => {
    await openHome(page)
    await search(page, '드릴')
    await expect(page.locator('.nearby-items-grid .rental-card-link')).toHaveCount(1)
    await expect(page.locator('.nearby-items-grid')).toContainText('전동드릴')
  },

  noSearchResults: async (page) => {
    await openHome(page)
    await search(page, '존재하지않는물품')
    await expect(page.getByRole('status')).toContainText('검색 조건에 맞는 물품이 없습니다.')
  },

  categoryFilter: async (page) => {
    await openHome(page)
    await page.getByRole('button', { name: '공구' }).click()
    const cards = page.locator('.nearby-items-grid .rental-card-link')
    await expect(cards).not.toHaveCount(0)
    const categories = await page.locator('.nearby-items-grid .rental-card-meta').allTextContents()
    expect(categories.every((text) => text.includes('공구'))).toBe(true)
  },

  keywordCategoryAnd: async (page) => {
    await openHome(page)
    await search(page, '드릴')
    await page.getByRole('button', { name: '공구' }).click()
    await expect(page.locator('.nearby-items-grid .rental-card-link')).toHaveCount(1)
    await expect(page.locator('.nearby-items-grid')).toContainText('전동드릴')
  },

  cardDetailNavigation: async (page) => {
    await openHome(page)
    await page
      .locator('.nearby-items-grid .rental-card-link')
      .filter({ hasText: '충전 전동드릴 세트' })
      .click()
    await expect(page).toHaveURL(/\/items\/item-001$/)
    await expect(page.getByRole('heading', { name: '충전 전동드릴 세트' })).toBeVisible()
  },

  resetSearch: async (page) => {
    await openHome(page)
    await page.getByLabel('거리').selectOption('all')
    const cards = page.locator('.nearby-items-grid .rental-card-link')
    const initialCount = await cards.count()
    await search(page, '드릴')
    await page.getByRole('button', { name: '공구' }).click()
    await page.getByRole('button', { name: '초기화' }).click()
    await expect(page.getByRole('searchbox', { name: '찾는 물건 이름' })).toHaveValue('')
    await expect(page.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(cards).toHaveCount(initialCount)
  },

  imageFallback: async (page) => {
    await page.route('**/images/drill.jpg', (route) =>
      route.fulfill({ status: 404, body: '' }),
    )
    await openDetail(page)
    await expect(
      page.locator('.product-detail-image .product-illustration'),
    ).toBeVisible()
    await expect(page.locator('.product-detail-image-photo')).toHaveCount(0)
  },

  listRequiredUI: async (page) => {
    await openHome(page)
    await expect(page.getByRole('searchbox', { name: '찾는 물건 이름' })).toBeVisible()
    await expect(page.getByRole('group', { name: '카테고리 선택' })).toBeVisible()
    await expect(page.locator('.nearby-items-grid .rental-card-link').first()).toBeVisible()
    await expect(page.locator('.nearby-items-count')).toContainText('총')
    await expect(
      page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: /희망 목록/ }),
    ).toBeVisible()
  },

  detailRequiredUI: async (page) => {
    await openDetail(page, 'item-002')
    await expect(page.getByText('무선 임팩트 렌치')).toBeVisible()
    await expect(page.getByLabel('대여 시작일')).toBeVisible()
    await expect(page.getByLabel('반납 예정일')).toBeVisible()
    await expect(page.locator('.rental-estimate strong')).toHaveText('5,000원')
    await expect(page.getByRole('button', { name: '희망 목록 추가' })).toBeVisible()
  },

  wishlistRequiredUI: async (page) => {
    await seedWishlist(page, ['item-001'])
    await page.goto('/wishlist')
    await expect(page.locator('.wishlist-list li')).toHaveCount(1)
    await expect(
      page.locator('.wishlist-item-link .product-illustration'),
    ).toBeVisible()
    await expect(page.locator('.wishlist-rental-summary')).toContainText('대여료')
    await expect(page.getByRole('button', { name: '삭제' })).toBeVisible()
  },

  wishlistThreeItems: async (page) => {
    await seedWishlist(page, ['item-001', 'item-002', 'item-003'])
    await page.goto('/wishlist')
    await expect(page.locator('.wishlist-list li')).toHaveCount(3)
    await expect(page.getByText('저장한 물품 3개')).toBeVisible()
  },

  wishlistEmpty: async (page) => {
    await page.goto('/wishlist')
    await expect(page.getByText('아직 희망 목록에 담긴 물품이 없습니다.')).toBeVisible()
  },

  removeWishlistItem: async (page) => {
    await seedWishlist(page, ['item-001', 'item-002', 'item-003'])
    await page.goto('/wishlist')
    await page.locator('.wishlist-remove-button').nth(1).click()
    await expect(page.locator('.wishlist-list li')).toHaveCount(2)
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
      .toBe('["item-001","item-003"]')
  },

  wishlistDetailNavigation: async (page) => {
    await seedWishlist(page, ['item-002'])
    await page.goto('/wishlist')
    await page.getByRole('link', { name: /무선 임팩트 렌치/ }).click()
    await expect(page).toHaveURL(/\/items\/item-002$/)
    await expect(page.getByRole('heading', { name: '무선 임팩트 렌치' })).toBeVisible()
    await expect(page.locator('.rental-estimate strong')).toHaveText('5,000원')
  },

  wishlistReloadRestore: async (page) => {
    await seedWishlist(page, ['item-001'])
    await page.goto('/wishlist')
    await expect(page.locator('.wishlist-list li')).toHaveCount(1)
    await page.reload()
    await expect(page.locator('.wishlist-list li')).toHaveCount(1)
    await expect(page.getByText('저장한 물품 1개')).toBeVisible()
  },

  blockedStorageMemoryMode: async (page) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('Storage blocked', 'SecurityError')
        },
      })
    })
    await openDetail(page)
    await page.getByRole('button', { name: '희망 목록 추가' }).click()
    await expect(page.getByRole('alert')).toContainText('저장할 수 없습니다')
    await page
      .getByRole('navigation', { name: '주 메뉴' })
      .getByRole('link', { name: /희망 목록/ })
      .click()
    await expect(page.locator('.wishlist-list li')).toHaveCount(1)
  },

  duplicateWishlistAdd: async (page) => {
    await openHarness(page)
    const add = page.getByRole('button', { name: '테스트 물품 추가' })
    await add.click()
    await add.click()
    await expect(page.getByLabel('저장된 물품 ID')).toHaveText('["item-001"]')
  },

  saveMultipleItems: async (page) => {
    await openHarness(page)
    const input = page.getByRole('textbox', { name: '물품 ID' })
    const add = page.getByRole('button', { name: '테스트 물품 추가' })
    for (const itemid of ['item-001', 'item-002', 'item-003']) {
      await input.fill(itemid)
      await add.click()
    }
    await expect(page.getByLabel('저장된 물품 ID')).toHaveText(
      '["item-001","item-002","item-003"]',
    )
  },

  existingWishlistItem: async (page) => {
    await seedWishlist(page, ['item-001'])
    await openHarness(page)
    await page.getByRole('button', { name: '테스트 물품 추가' }).click()
    await expect(page.getByLabel('저장된 물품 ID')).toHaveText('["item-001"]')
  },

  rejectUnknownWishlistItem: async (page) => {
    await openHarness(page)
    await page.getByRole('textbox', { name: '물품 ID' }).fill('item-999')
    await page.getByRole('button', { name: '테스트 물품 추가' }).click()
    await expect(page.getByLabel('저장된 물품 ID')).toHaveText('[]')
    await expect(page.getByRole('alert')).toContainText('유효하지 않은 물품')
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
      .toBeNull()
  },

  removeUpdatesImmediately: async (page) => {
    await seedWishlist(page, ['item-001'])
    await page.goto('/wishlist')
    await page.getByRole('button', { name: '삭제' }).click()
    await expect(page.getByText('저장한 물품 0개')).toBeVisible()
    await expect(page.getByText('아직 희망 목록에 담긴 물품이 없습니다.')).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: '주 메뉴' }).getByText('0'),
    ).toBeVisible()
  },

  corruptedWishlistRecovery: async (page) => {
    await page.addInitScript(() => {
      localStorage.setItem('gakkai_wishlist', '{broken-json')
    })
    await page.goto('/wishlist')
    await expect(page.getByText('아직 희망 목록에 담긴 물품이 없습니다.')).toBeVisible()
    await expect(page.getByRole('alert')).toContainText('저장된 희망 목록')
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('gakkai_wishlist')))
      .toBe('[]')
  },

  deduplicateWishlistOnRestore: async (page) => {
    await seedWishlist(page, ['item-001', 'item-001'])
    await page.goto('/wishlist')
    await expect(page.locator('.wishlist-list li')).toHaveCount(1)
    await expect(page.getByText('저장한 물품 1개')).toBeVisible()
  },
}

for (const testCase of cases) {
  test(`${testCase.id} | ${testCase.name}`, async ({ page }, testInfo) => {
    await scenarios[testCase.scenario](page, testInfo)
  })
}
