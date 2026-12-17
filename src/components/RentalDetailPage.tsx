import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import type { RentalDetailRecord, RentalPeriod } from '../types/rental'
import { useWishlist } from '../context/useWishlist'
import { getListReturnPath } from '../utils/navigation'
import { getErrorMessage } from '../utils/errorMessage'
import {
  getRentalCategoryLabel,
  mapRentalItemRow,
  type RentalItemRow,
} from '../utils/rentalDetails'
import Footer from './Footer'
import Header from './Header'
import ProductDetailImage from './ProductDetailImage'
import ProductDetailInfo from './ProductDetailInfo'
import RentalCostCalculator from './RentalCostCalculator'

export default function RentalDetailPage() {
  const { itemid } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const requestVersion = useRef(0)
  const [item, setItem] = useState<RentalDetailRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const {
    addItem,
    error: wishlistError,
    hasItem,
    setRentalPeriod,
  } = useWishlist()
  const returnPath = getListReturnPath(location.state)
  const loadItem = useCallback(async () => {
    const currentRequest = ++requestVersion.current
    if (!itemid) {
      if (requestVersion.current === currentRequest) {
        setItem(null)
        setIsLoading(false)
      }
      return
    }

    setItem(null)
    setIsLoading(true)
    setLoadError(null)
    try {
      const { supabaseClient } = await import('../lib/supabseClient')
      const { data, error } = await supabaseClient
        .from('rental_items')
        .select('*')
        .eq('item_id', itemid)
        .maybeSingle()

      if (error) throw error
      if (requestVersion.current === currentRequest) {
        setItem(data ? mapRentalItemRow(data as RentalItemRow) : null)
      }
    } catch (error) {
      if (requestVersion.current === currentRequest) {
        setItem(null)
        const message = getErrorMessage(error)
        setLoadError(
          message
            ? `물품 정보를 불러오지 못했습니다: ${message}`
            : '물품 정보를 불러오지 못했습니다. 다시 시도해 주세요.',
        )
      }
    } finally {
      if (requestVersion.current === currentRequest) setIsLoading(false)
    }
  }, [itemid])

  useEffect(() => {
    let isCurrent = true
    void Promise.resolve().then(() => {
      if (isCurrent) void loadItem()
    })
    return () => {
      isCurrent = false
      requestVersion.current += 1
    }
  }, [loadItem])

  const handleRentalPeriodChange = useCallback(
    (period: RentalPeriod | null) => {
      if (item) setRentalPeriod(item.itemid, period)
    },
    [item, setRentalPeriod],
  )

  const handleReturnToList = () => navigate(returnPath)

  return (
    <>
      <Header />
      <main className="product-detail-page">
        {isLoading ? (
          <div className="product-detail-inner detail-loading" role="status">
            <span className="detail-loading-spinner" aria-hidden="true" />
            <p>물품 정보를 불러오는 중...</p>
          </div>
        ) : loadError ? (
          <div className="product-detail-inner product-detail-not-found">
            <p className="detail-error-code">DETAIL_LOAD_ERROR</p>
            <p className="detail-load-error" role="alert">{loadError}</p>
            <button
              className="product-detail-back"
              type="button"
              onClick={() => void loadItem()}
            >
              다시 시도
            </button>
            <button
              className="product-detail-back"
              type="button"
              onClick={handleReturnToList}
            >
              목록으로 돌아가기
            </button>
          </div>
        ) : item ? (
          <div className="product-detail-inner">
            <header className="product-detail-heading">
              <p className="product-detail-category">
                {getRentalCategoryLabel(item.category_id)}
              </p>
              <h1 className="product-detail-title">{item.item_name}</h1>
            </header>
            <div className="product-detail-layout">
              <ProductDetailImage item={item} />
              <div className="product-detail-sidebar">
                <ProductDetailInfo item={item} />
                <RentalCostCalculator
                  dailyPrice={item.daily_price}
                  onRentalPeriodChange={handleRentalPeriodChange}
                />
                <div className="product-detail-actions">
                  <button
                    className={`wishlist-add-button${hasItem(item.itemid) ? ' is-added' : ''}`}
                    type="button"
                    disabled={hasItem(item.itemid)}
                    onClick={() => addItem(item.itemid)}
                  >
                    {hasItem(item.itemid) ? '추가됨' : '희망 목록 추가'}
                  </button>
                  <button
                    className="product-detail-back"
                    type="button"
                    onClick={handleReturnToList}
                  >
                    목록으로 돌아가기
                  </button>
                </div>
                {wishlistError && (
                  <p className="wishlist-storage-error" role="alert">
                    {wishlistError}
                  </p>
                )}
              </div>
            </div>
            <p className="mvp-notice" role="note">
              체험용 MVP입니다. 실제 예약·결제·거래는 지원하지 않습니다.
            </p>
          </div>
        ) : (
          <div className="product-detail-inner product-detail-not-found">
            <p className="detail-error-code">ITEM_NOT_FOUND</p>
            <h1 className="product-detail-title">물품을 찾을 수 없습니다.</h1>
            <button
              className="product-detail-back"
              type="button"
              onClick={handleReturnToList}
            >
              목록으로 돌아가기
            </button>
            <p className="mvp-notice" role="note">
              체험용 MVP입니다. 실제 예약·결제·거래는 지원하지 않습니다.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
