import { rentalCategories, rentalDistances } from '../types/rental'
import type { RentalCategoryFilter, SearchFilters } from '../types/rental'
import { parseRentalDistance } from '../utils/rentalSearch'

type NearbySearchProps = {
  keyword: string
  category: RentalCategoryFilter
  distance: SearchFilters['distance']
  onKeywordChange: (keyword: string) => void
  onSearch: () => void
  onCategoryChange: (category: RentalCategoryFilter) => void
  onDistanceChange: (distance: SearchFilters['distance']) => void
  onReset: () => void
}

export default function NearbySearch({
  keyword,
  category,
  distance,
  onKeywordChange,
  onSearch,
  onCategoryChange,
  onDistanceChange,
  onReset,
}: NearbySearchProps) {
  return (
    <section
      className="nearby-search-section"
      aria-labelledby="nearby-search-title"
    >
      <div className="nearby-search-inner">
        <div className="nearby-search-heading">
          <p className="section-eyebrow">FIND NEARBY</p>
          <h2 className="recommendations-title" id="nearby-search-title">
            어떤 물건이 필요하세요?
          </h2>
        </div>
        <div className="nearby-search-panel">
          <form
            className="nearby-search-form"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              onSearch()
            }}
          >
            <label className="visually-hidden" htmlFor="nearby-item-search">
              찾는 물건 이름
            </label>
            <input
              className="nearby-search-input"
              id="nearby-item-search"
              type="search"
              placeholder="찾는 물건 이름을 입력하세요."
              value={keyword}
              onChange={(event) => onKeywordChange(event.target.value)}
            />
            <button className="nearby-search-submit" type="submit">
              검색
            </button>
          </form>

          <div className="nearby-search-filters">
            <div
              className="category-filter"
              role="group"
              aria-label="카테고리 선택"
            >
              {rentalCategories.map((option) => (
                <button
                  className={`category-filter-button${category === option ? ' is-selected' : ''}`}
                  key={option}
                  type="button"
                  aria-pressed={category === option}
                  onClick={() => onCategoryChange(option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <div className="nearby-search-options">
              <label className="distance-filter-label" htmlFor="distance-filter">
                거리
              </label>
              <select
                className="distance-filter"
                id="distance-filter"
                value={distance}
                onChange={(event) =>
                  onDistanceChange(parseRentalDistance(event.target.value))
                }
              >
                <option value="all">전체 거리</option>
                {rentalDistances.map((option) => (
                  <option key={option} value={option}>
                    {option}km
                  </option>
                ))}
              </select>
              <button
                className="nearby-search-reset"
                type="button"
                onClick={onReset}
              >
                초기화
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
