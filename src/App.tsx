import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import NearbyItems from './components/NearbyItems'
import NearbySearch from './components/NearbySearch'
import RentalDetailPage from './components/RentalDetailPage'
import Recommendations from './components/Recommendations'
import WishlistPage from './components/WishlistPage'
import { AuthProvider } from './context/AuthProvider'
import { WishlistProvider } from './context/WishlistProvider'
import { nearbyItems } from './data/rentals'
import type { SearchFilters } from './types/rental'
import { buildSearchUrl, filterNearbyItems, readSearchFilters } from './utils/rentalSearch'

const AuthPage = lazy(() => import('./components/AuthPage'))

function HomePage() {
  const location = useLocation()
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
    useState<SearchFilters['category']>(initialSearchFilters.category)
  const [selectedDistance, setSelectedDistance] =
    useState<SearchFilters['distance']>(initialSearchFilters.distance)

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
    const nextUrl = buildSearchUrl(window.location.href, {
      keyword: searchKeyword,
      appliedKeyword: appliedSearchKeyword,
      category: selectedCategory,
      distance: selectedDistance,
    })

    window.history.replaceState(window.history.state, '', nextUrl)
  }, [searchKeyword, appliedSearchKeyword, selectedCategory, selectedDistance])

  useEffect(() => {
    const sectionId = decodeURIComponent(location.hash.slice(1))
    if (!sectionId) return

    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView()
    })
  }, [location.hash])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Recommendations />
        <NearbySearch
          keyword={searchKeyword}
          category={selectedCategory}
          distance={selectedDistance}
          onKeywordChange={setSearchKeyword}
          onSearch={() => setAppliedSearchKeyword(searchKeyword.trim())}
          onCategoryChange={setSelectedCategory}
          onDistanceChange={setSelectedDistance}
          onReset={resetSearch}
        />
        <NearbyItems items={filteredNearbyItems} hasItems={nearbyItems.length > 0} />
      </main>
      <Footer />
    </>
  )
}

function NotFoundPage() {
  return (
    <>
      <Header />
      <main className="product-detail-page">
        <div className="product-detail-inner product-detail-not-found">
          <h1 className="product-detail-title">페이지를 찾을 수 없습니다.</h1>
          <Link className="product-detail-back" to="/">
            홈으로 돌아가기
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WishlistProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/items/:itemid" element={<RentalDetailPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route
              path="/auth"
              element={
                <Suspense
                  fallback={
                    <main className="auth-page" role="status">
                      인증 화면을 불러오는 중...
                    </main>
                  }
                >
                  <AuthPage />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
