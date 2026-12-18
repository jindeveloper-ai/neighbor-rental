import { expect } from '@playwright/test'

export const TEST_USER = {
  id: 'a6e2d445-8eed-471a-9c4a-9cb1da8fdb1a',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'member@example.com',
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {},
  identities: [],
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
}

export async function installSupabaseGuards(page) {
  const unexpectedRequest = (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({
        code: 'UNMOCKED_SUPABASE_REQUEST',
        message: 'Unexpected Supabase request in CI test',
      }),
    })

  await page.route('**/auth/v1/**', unexpectedRequest)
  await page.route('**/rest/v1/**', unexpectedRequest)
  await page.route('**/storage/v1/**', unexpectedRequest)
}

export async function mockRentalItems(page, items) {
  const requests = []

  await page.route('**/rest/v1/rental_items**', async (route) => {
    const url = new URL(route.request().url())
    const itemFilter = url.searchParams.get('item_id')
    requests.push({
      order: url.searchParams.get('order'),
      itemFilter,
    })

    let responseItems = items
    let responseBody = items
    if (itemFilter?.startsWith('eq.')) {
      responseBody =
        items.find((item) => item.item_id === itemFilter.slice(3)) ?? null
    } else if (itemFilter?.startsWith('in.')) {
      const itemIds = new Set(itemFilter.slice(4, -1).split(','))
      responseItems = items.filter((item) => itemIds.has(item.item_id))
      responseBody = responseItems
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(responseBody),
    })
  })

  return requests
}

export async function loginAsTestUser(page) {
  await page.route('**/auth/v1/token*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: 'test-access-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'test-refresh-token',
        user: TEST_USER,
      }),
    }),
  )
  await page.route('**/auth/v1/user', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(TEST_USER),
    }),
  )

  await page.goto('/auth')
  await page.getByLabel('이메일').fill(TEST_USER.email)
  await page.getByLabel('비밀번호').fill('password123')
  await page.getByRole('button', { name: '로그인', exact: true }).click()
  await expect(page.getByText(TEST_USER.email, { exact: true })).toBeVisible()
}
