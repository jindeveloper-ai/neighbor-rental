import { useEffect, useRef, useState } from 'react'
import { Camera, MessageCircle } from 'lucide-react'
import './App.css'

type RentalStatus = '대여가능' | '예약가능' | '대여중'
const rentalCategories = ['전체', '공구', '캠핑', '전자기기', '생활용품'] as const
const rentalDistances = [1, 2, 3, 4, 5] as const
type RentalCategoryFilter = (typeof rentalCategories)[number]
type RentalCategory = Exclude<RentalCategoryFilter, '전체'>

type SearchFilters = {
  keyword: string
  appliedKeyword: string
  category: RentalCategoryFilter
  distance: (typeof rentalDistances)[number] | 'all'
}

type Recommendation = {
  category: RentalCategory
  neighborhood: string
  distance: string
  name: string
  description: string
  dailyPrice: string
  status: RentalStatus
  illustration: 'drill' | 'tent' | 'speaker' | 'mop'
}

type NearbyItem = {
  id: string
  category: RentalCategory
  neighborhood: string
  distanceKm: number
  name: string
  description: string
  dailyPrice: number
  status: RentalStatus
  illustration: Recommendation['illustration']
}

const recommendations: Recommendation[] = [
  {
    category: '공구',
    neighborhood: '성수동',
    distance: '350m',
    name: '충전 전동드릴 세트',
    description: '가정용 수리와 조립에 필요한 비트 포함',
    dailyPrice: '4,000원',
    status: '대여가능',
    illustration: 'drill',
  },
  {
    category: '캠핑',
    neighborhood: '서울숲동',
    distance: '600m',
    name: '2인용 경량 캠핑 텐트',
    description: '설치가 쉬운 입문용 텐트와 전용 가방',
    dailyPrice: '8,000원',
    status: '예약가능',
    illustration: 'tent',
  },
  {
    category: '전자기기',
    neighborhood: '뚝섬동',
    distance: '800m',
    name: '휴대용 블루투스 스피커',
    description: '야외에서도 오래가는 방수 스피커',
    dailyPrice: '3,000원',
    status: '대여가능',
    illustration: 'speaker',
  },
  {
    category: '생활용품',
    neighborhood: '성수동',
    distance: '1.2km',
    name: '스팀 청소기',
    description: '바닥과 패브릭을 산뜻하게 관리해요',
    dailyPrice: '6,000원',
    status: '대여중',
    illustration: 'mop',
  },
]

const nearbyItems: NearbyItem[] = [
  {
    id: 'tool-drill',
    category: '공구',
    neighborhood: '성수동',
    distanceKm: 0.35,
    name: '충전 전동드릴 세트',
    description: '가정용 수리와 조립에 필요한 비트 포함',
    dailyPrice: 4000,
    status: '대여가능',
    illustration: 'drill',
  },
  {
    id: 'tool-impact-wrench',
    category: '공구',
    neighborhood: '서울숲동',
    distanceKm: 1.8,
    name: '무선 임팩트 렌치',
    description: '자동차 타이어 교체와 강한 볼트 작업에 적합',
    dailyPrice: 5000,
    status: '예약가능',
    illustration: 'drill',
  },
  {
    id: 'tool-ladder',
    category: '공구',
    neighborhood: '뚝섬동',
    distanceKm: 2.6,
    name: '3단 접이식 사다리',
    description: '가벼운 알루미늄 소재로 실내 작업에 편리해요',
    dailyPrice: 2500,
    status: '대여중',
    illustration: 'drill',
  },
  {
    id: 'tool-screwdriver-set',
    category: '공구',
    neighborhood: '성수동',
    distanceKm: 3.4,
    name: '정밀 드라이버 세트',
    description: '가전과 작은 소품 수리에 쓰는 24종 세트',
    dailyPrice: 2000,
    status: '대여가능',
    illustration: 'drill',
  },
  {
    id: 'tool-pressure-washer',
    category: '공구',
    neighborhood: '금호동',
    distanceKm: 4.8,
    name: '고압 세척기',
    description: '베란다와 자전거 묵은 때를 시원하게 세척해요',
    dailyPrice: 9000,
    status: '예약가능',
    illustration: 'drill',
  },
  {
    id: 'camping-tent',
    category: '캠핑',
    neighborhood: '서울숲동',
    distanceKm: 0.6,
    name: '2인용 경량 캠핑 텐트',
    description: '설치가 쉬운 입문용 텐트와 전용 가방',
    dailyPrice: 8000,
    status: '예약가능',
    illustration: 'tent',
  },
  {
    id: 'camping-chair',
    category: '캠핑',
    neighborhood: '성수동',
    distanceKm: 0.4,
    name: '릴렉스 캠핑 의자',
    description: '접이식 프레임과 휴대용 수납 가방 포함',
    dailyPrice: 1500,
    status: '대여가능',
    illustration: 'tent',
  },
  {
    id: 'camping-sleeping-bag',
    category: '캠핑',
    neighborhood: '옥수동',
    distanceKm: 1.6,
    name: '3계절 침낭',
    description: '봄부터 가을까지 따뜻하게 사용할 수 있어요',
    dailyPrice: 3000,
    status: '대여중',
    illustration: 'tent',
  },
  {
    id: 'camping-stove',
    category: '캠핑',
    neighborhood: '행당동',
    distanceKm: 2.2,
    name: '휴대용 가스 버너',
    description: '야외 식사 준비에 간편한 케이스 포함 버너',
    dailyPrice: 3500,
    status: '대여가능',
    illustration: 'tent',
  },
  {
    id: 'camping-cooler',
    category: '캠핑',
    neighborhood: '금호동',
    distanceKm: 4.2,
    name: '캠핑용 아이스박스',
    description: '음료와 식재료를 시원하게 보관하는 24L 용량',
    dailyPrice: 4000,
    status: '예약가능',
    illustration: 'tent',
  },
  {
    id: 'electronics-speaker',
    category: '전자기기',
    neighborhood: '뚝섬동',
    distanceKm: 0.8,
    name: '휴대용 블루투스 스피커',
    description: '야외에서도 오래가는 방수 스피커',
    dailyPrice: 3000,
    status: '대여가능',
    illustration: 'speaker',
  },
  {
    id: 'electronics-projector',
    category: '전자기기',
    neighborhood: '성수동',
    distanceKm: 1.1,
    name: '미니 빔프로젝터',
    description: '집에서 영화 감상하기 좋은 휴대용 프로젝터',
    dailyPrice: 7000,
    status: '대여가능',
    illustration: 'speaker',
  },
  {
    id: 'electronics-tablet',
    category: '전자기기',
    neighborhood: '왕십리동',
    distanceKm: 2.8,
    name: '10인치 태블릿 PC',
    description: '영상 시청과 간단한 문서 작업에 유용해요',
    dailyPrice: 6000,
    status: '예약가능',
    illustration: 'speaker',
  },
  {
    id: 'electronics-action-camera',
    category: '전자기기',
    neighborhood: '옥수동',
    distanceKm: 3.7,
    name: '액션캠 촬영 세트',
    description: '야외 활동을 담는 방수 카메라와 마운트',
    dailyPrice: 5000,
    status: '대여중',
    illustration: 'speaker',
  },
  {
    id: 'electronics-ring-light',
    category: '전자기기',
    neighborhood: '행당동',
    distanceKm: 4.6,
    name: '삼각대 링 라이트',
    description: '촬영과 화상 통화에 쓰는 밝기 조절 조명',
    dailyPrice: 2500,
    status: '대여가능',
    illustration: 'speaker',
  },
  {
    id: 'household-steam-cleaner',
    category: '생활용품',
    neighborhood: '성수동',
    distanceKm: 1.2,
    name: '스팀 청소기',
    description: '바닥과 패브릭을 산뜻하게 관리해요',
    dailyPrice: 6000,
    status: '대여중',
    illustration: 'mop',
  },
  {
    id: 'household-air-purifier',
    category: '생활용품',
    neighborhood: '서울숲동',
    distanceKm: 0.9,
    name: '소형 공기청정기',
    description: '침실과 작은 방에 놓기 좋은 저소음 제품',
    dailyPrice: 4500,
    status: '대여중',
    illustration: 'mop',
  },
  {
    id: 'household-steam-iron',
    category: '생활용품',
    neighborhood: '뚝섬동',
    distanceKm: 1.4,
    name: '핸디형 스팀다리미',
    description: '외출 전 옷 주름을 빠르게 펴는 휴대용 다리미',
    dailyPrice: 3000,
    status: '대여가능',
    illustration: 'mop',
  },
  {
    id: 'household-carpet-cleaner',
    category: '생활용품',
    neighborhood: '왕십리동',
    distanceKm: 3.1,
    name: '습식 카펫 청소기',
    description: '러그와 패브릭 소파의 얼룩을 세척해요',
    dailyPrice: 8000,
    status: '예약가능',
    illustration: 'mop',
  },
  {
    id: 'household-folding-table',
    category: '생활용품',
    neighborhood: '금호동',
    distanceKm: 5,
    name: '접이식 다용도 테이블',
    description: '손님맞이와 작업 공간에 두루 쓰는 테이블',
    dailyPrice: 2000,
    status: '대여가능',
    illustration: 'mop',
  },
]

function filterNearbyItems(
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
      distance === 'all' || item.distanceKm <= distance

    return matchesKeyword && matchesCategory && matchesDistance
  })
}

function parseRentalDistance(value: string): SearchFilters['distance'] {
  if (value === 'all') return 'all'

  const requestedDistance = Number(value)
  return rentalDistances.find((option) => option === requestedDistance) ?? 1
}

function readSearchFilters(search: string): SearchFilters {
  const params = new URLSearchParams(search)
  const keyword = params.get('q') ?? ''
  const category = rentalCategories.find(
    (option) => option === params.get('category'),
  ) ?? '전체'

  return {
    keyword,
    appliedKeyword: params.get('applied') ?? keyword,
    category,
    distance: parseRentalDistance(params.get('distance') ?? ''),
  }
}

function buildSearchUrl(currentUrl: string, filters: SearchFilters): string {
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

const navigation = [
  { label: '홈', href: '#home' },
  { label: '물품 둘러보기', href: '#items' },
  { label: '대여 목록', href: '#rentals' },
  { label: '물품 등록', href: '#register', className: 'nav-link--register' },
  { label: '로그인', href: '#login', className: 'nav-link--login' },
]

const currentYear = new Date().getFullYear()

function ProductIllustration({
  illustration,
}: {
  illustration: Recommendation['illustration']
}) {
  return (
    <svg
      className={`product-illustration product-illustration--${illustration}`}
      viewBox="0 0 400 300"
      role="img"
      aria-label="물품 일러스트"
    >
      <rect className="illustration-background" width="400" height="300" rx="12" />
      <circle className="illustration-sun" cx="320" cy="68" r="26" />
      {illustration === 'drill' && (
        <g className="illustration-tool">
          <path d="M101 129h116l35 25-35 25h-34v44h-42v-44h-40z" />
          <path d="M217 137h45v34h-45z" />
          <path d="M262 145h39v18h-39z" />
          <path d="M119 137h46v16h-46z" />
          <circle cx="185" cy="154" r="10" />
        </g>
      )}
      {illustration === 'tent' && (
        <g className="illustration-camp">
          <path d="m76 222 115-143 133 143H76Z" />
          <path d="m191 79 4 143h129L191 79Z" />
          <path d="m193 152-53 70h56l-3-70Z" />
          <path d="M79 232h246" />
          <path d="m117 222 74-143 89 143" />
        </g>
      )}
      {illustration === 'speaker' && (
        <g className="illustration-audio">
          <rect x="139" y="71" width="122" height="168" rx="22" />
          <circle cx="200" cy="157" r="39" />
          <circle cx="200" cy="157" r="12" />
          <circle cx="200" cy="99" r="5" />
          <path d="M280 117c15 21 15 57 0 78M297 99c25 32 25 82 0 114" />
        </g>
      )}
      {illustration === 'mop' && (
        <g className="illustration-clean">
          <path d="m177 79 46 13-65 128-34-18 53-123Z" />
          <path d="m153 207 49 25-13 25-69-22 33-28Z" />
          <rect x="195" y="65" width="67" height="57" rx="12" />
          <path d="M208 65V51h40v14" />
          <path d="M215 91h27" />
          <path d="M240 149c8-9 8-18 0-27m22 31c11-12 11-27 0-39" />
        </g>
      )}
    </svg>
  )
}

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [heroCopyHeight, setHeroCopyHeight] = useState<number>()
  const [initialSearchFilters] = useState(() =>
    readSearchFilters(window.location.search),
  )
  const [searchKeyword, setSearchKeyword] = useState(
    initialSearchFilters.keyword,
  )
  const [appliedSearchKeyword, setAppliedSearchKeyword] = useState(
    initialSearchFilters.appliedKeyword,
  )
  const [selectedCategory, setSelectedCategory] =
    useState<RentalCategoryFilter>(initialSearchFilters.category)
  const [selectedDistance, setSelectedDistance] = useState(
    initialSearchFilters.distance,
  )
  const heroCopyRef = useRef<HTMLDivElement>(null)

  const closeMenu = () => setIsMenuOpen(false)
  const filteredNearbyItems = filterNearbyItems(
    nearbyItems,
    appliedSearchKeyword,
    selectedCategory,
    selectedDistance,
  )

  const resetSearch = () => {
    setSearchKeyword('')
    setAppliedSearchKeyword('')
    setSelectedCategory('전체')
    setSelectedDistance('all')
  }

  useEffect(() => {
    const heroCopy = heroCopyRef.current
    if (!heroCopy) return

    const resizeObserver = new ResizeObserver(([entry]) => {
      if (entry) setHeroCopyHeight(entry.contentRect.height)
    })

    resizeObserver.observe(heroCopy)
    return () => resizeObserver.disconnect()
  }, [])

  useEffect(() => {
    const nextUrl = buildSearchUrl(window.location.href, {
      keyword: searchKeyword,
      appliedKeyword: appliedSearchKeyword,
      category: selectedCategory,
      distance: selectedDistance,
    })

    window.history.replaceState(window.history.state, '', nextUrl)
  }, [searchKeyword, appliedSearchKeyword, selectedCategory, selectedDistance])

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#home" aria-label="우리동네 물건 대여 홈">
            <svg
              className="brand-icon"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.5 14.2 16 4.8l11.5 9.4v12.3a1 1 0 0 1-1 1h-21a1 1 0 0 1-1-1V14.2Z"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M12.3 27.5v-8.8h7.4v8.8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
            <span className="brand-name">우리동네 물건 대여</span>
          </a>

          <div className="mobile-actions">
            <button
              className="menu-toggle"
              type="button"
              aria-label={isMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={isMenuOpen}
              aria-controls="primary-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
            <a
              className="nav-link nav-link--login mobile-login"
              href="#login"
              onClick={closeMenu}
            >
              로그인
            </a>
          </div>

          <nav
            className={`primary-navigation${isMenuOpen ? ' is-open' : ''}`}
            id="primary-navigation"
            aria-label="주 메뉴"
          >
            {navigation.map(({ label, href, className = '' }) => (
              <a
                className={`nav-link ${className}`.trim()}
                href={href}
                key={label}
                onClick={closeMenu}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="hero-section" id="home">
        <div className="hero-inner">
          <div className="hero-copy" ref={heroCopyRef}>
            <h1 className="hero-title">
              필요한 물건,
              <br />
              우리 동네에서 빌려요.
            </h1>
            <div className="hero-description">
              <p>
                필요한 물건을 가까이에서 찾으세요
                <br />
                전동드릴, 캠핑용품, 생활 공구까지.
              </p>
              <p>
                잠시 필요한 물건을 우리 동네에서 검색하고 예상 이용 금액을
                확인해보세요.
              </p>
            </div>
            <a className="hero-button" href="#items">
              물품 둘러보기
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>

          <div className="hero-visual">
            <img
              className="hero-image"
              src="/hero-image.png"
              alt="우리 동네에서 대여할 수 있는 물품"
              style={{
                maxHeight: heroCopyHeight ? `${heroCopyHeight}px` : undefined,
              }}
            />
          </div>
        </div>
        <section className="recommendations-section" id="browse" aria-labelledby="recommendations-title">
          <div className="recommendations-inner">
            <div className="recommendations-heading">
              <div>
                <p className="section-eyebrow">NEARBY PICKS</p>
                <h2 className="recommendations-title" id="recommendations-title">
                  우리 동네 추천 물품
                </h2>
                <p className="recommendations-description">
                  가까운 이웃이 나누는 유용한 물건을 만나보세요.
                </p>
              </div>
              <a className="recommendations-link" href="#items">
                물품 더 보기
                <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="recommendations-grid">
              {recommendations.map((item) => (
                <article className="rental-card" key={item.name}>
                  <div className="rental-card-image">
                    <ProductIllustration illustration={item.illustration} />
                  </div>
                  <div className="rental-card-content">
                    <div className="rental-card-meta">
                      <span>
                        {item.category} <span aria-hidden="true">·</span>{' '}
                        {item.neighborhood}
                      </span>
                      <span className="rental-card-distance">{item.distance}</span>
                    </div>
                    <h3 className="rental-card-title">{item.name}</h3>
                    <p className="rental-card-description">{item.description}</p>
                    <div className="rental-card-footer">
                      <p className="rental-card-price">
                        {item.dailyPrice}
                        <span> / 일</span>
                      </p>
                      <span
                        className={`rental-status rental-status--${item.status === '대여가능' ? 'available' : item.status === '예약가능' ? 'reservable' : 'rented'}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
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
                  setAppliedSearchKeyword(searchKeyword.trim())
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
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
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
                  {rentalCategories.map((category) => (
                    <button
                      className={`category-filter-button${selectedCategory === category ? ' is-selected' : ''}`}
                      key={category}
                      type="button"
                      aria-pressed={selectedCategory === category}
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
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
                    value={selectedDistance}
                    onChange={(event) =>
                      setSelectedDistance(
                        parseRentalDistance(event.target.value),
                      )
                    }
                  >
                    <option value="all">전체 거리</option>
                    {rentalDistances.map((distance) => (
                      <option key={distance} value={distance}>
                        {distance}km
                      </option>
                    ))}
                  </select>
                  <button
                    className="nearby-search-reset"
                    type="button"
                    onClick={resetSearch}
                  >
                    초기화
                  </button>
                </div>
              </div>
            </div>

          </div>
        </section>
        <section
          className="nearby-items-section"
          id="items"
          aria-labelledby="nearby-items-title"
        >
          <div className="nearby-items-inner">
            <div className="nearby-items-heading">
              <div>
                <p className="section-eyebrow">LOCAL LISTINGS</p>
                <h2 className="recommendations-title" id="nearby-items-title">
                  우리 동네 물품
                </h2>
              </div>
              <p className="nearby-items-count" aria-live="polite">
                총 {filteredNearbyItems.length}개
              </p>
            </div>
            {nearbyItems.length === 0 ? (
              <p className="nearby-search-empty" role="status">
                등록된 물품이 없습니다.
              </p>
            ) : filteredNearbyItems.length === 0 ? (
              <p className="nearby-search-empty" role="status">
                검색 조건에 맞는 물품이 없습니다.
              </p>
            ) : (
              <div className="nearby-items-grid">
                {filteredNearbyItems.map((item) => (
                  <article className="rental-card" key={item.id}>
                    <div className="rental-card-image">
                      <ProductIllustration illustration={item.illustration} />
                    </div>
                    <div className="rental-card-content">
                      <div className="rental-card-meta">
                        <span>
                          {item.category} <span aria-hidden="true">·</span>{' '}
                          {item.neighborhood}
                        </span>
                        <span className="rental-card-distance">
                          {item.distanceKm < 1
                            ? `${Math.round(item.distanceKm * 1000)}m`
                            : `${item.distanceKm}km`}
                        </span>
                      </div>
                      <h3 className="rental-card-title">{item.name}</h3>
                      <p className="rental-card-description">
                        {item.description}
                      </p>
                      <div className="rental-card-footer">
                        <p className="rental-card-price">
                          {item.dailyPrice.toLocaleString('ko-KR')}
                          <span> / 일</span>
                        </p>
                        <span
                          className={`rental-status rental-status--${item.status === '대여가능' ? 'available' : item.status === '예약가능' ? 'reservable' : 'rented'}`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-brand">
            <a className="footer-brand-name" href="#home">
              우리동네 물건 대여
            </a>
            <p>이웃과 필요한 물건을 나누는 서비스</p>
          </div>
          <nav className="footer-shortcuts" aria-label="바로가기">
            <h2 className="footer-heading">바로가기</h2>
            <ul className="footer-link-list">
              <li>
                <a
                  className="footer-social-link"
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="인스타그램"
                  title="인스타그램"
                >
                  <Camera size={24} strokeWidth={1.8} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  className="footer-social-link"
                  href="https://pf.kakao.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="카카오채널"
                  title="카카오채널"
                >
                  <MessageCircle
                    size={24}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>
          </nav>
          <div className="footer-contact">
            <h2 className="footer-heading">연락처 및 주소</h2>
            <address>대전광역시 서구 둔산로 123, 3층</address>
            <a href="tel:0426338976">042-633-8976</a>
            <a href="mailto:contect@kakai.com">contect@kakai.com</a>
          </div>
          <div className="footer-copyright">
            <p>
              © {currentYear} 우리동네 물건 대여. 모든 권리 보유.
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
