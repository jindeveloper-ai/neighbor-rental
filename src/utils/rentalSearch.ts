import { rentalCategories, rentalDistances } from '../types/rental'
import type { NearbyItem, RentalCategoryFilter, SearchFilters } from '../types/rental'

export function filterNearbyItems(
  items: NearbyItem[],
  keyword: string,
  category: RentalCategoryFilter,
  distance: SearchFilters['distance'],
) {
  const normalizedKeyword = keyword.trim().toLocaleLowerCase()

  return items.filter((item) => {
    const searchableText = `${item.name} ${item.description}`.toLocaleLowerCase()
    const matchesKeyword = searchableText.includes(normalizedKeyword)
    const matchesCategory = category === '전체' || item.category === category
    const matchesDistance =
      distance === 'all' || item.distanceKm === null || item.distanceKm <= distance

    return matchesKeyword && matchesCategory && matchesDistance
  })
}

export function parseRentalDistance(value: string): SearchFilters['distance'] {
  if (value === 'all') return 'all'

  const requestedDistance = Number(value)
  return rentalDistances.find((option) => option === requestedDistance) ?? 1
}

export function readSearchFilters(search: string): SearchFilters {
  const params = new URLSearchParams(search)
  const keyword = params.get('q') ?? params.get('keyword') ?? ''
  const categoryIdMap: Record<string, RentalCategoryFilter> = {
    ALL: '전체',
    TOOL: '공구',
    CAMPING: '캠핑',
    APPLIANCE: '가전',
    ELECTRONICS: '전자기기',
    HOME: '생활용품',
    ETC: '기타',
  }
  const category =
    rentalCategories.find((option) => option === params.get('category')) ??
    categoryIdMap[params.get('category_id') ?? ''] ??
    '전체'

  return {
    keyword,
    appliedKeyword: params.get('applied') ?? keyword,
    category,
    distance: parseRentalDistance(params.get('distance') ?? ''),
  }
}

export function buildSearchUrl(currentUrl: string, filters: SearchFilters): string {
  const url = new URL(currentUrl)
  const params = url.searchParams

  if (filters.keyword) params.set('q', filters.keyword)
  else params.delete('q')

  if (filters.appliedKeyword === filters.keyword) params.delete('applied')
  else params.set('applied', filters.appliedKeyword)

  if (filters.category === '전체') params.delete('category')
  else params.set('category', filters.category)

  if (filters.distance === 1) params.delete('distance')
  else params.set('distance', String(filters.distance))

  return `${url.pathname}${url.search}${url.hash}`
}
