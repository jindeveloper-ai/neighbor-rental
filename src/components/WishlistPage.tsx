import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWishlist } from '../context/useWishlist'
import type { RentalDetailRecord, RentalPeriod } from '../types/rental'
import {
  findRentalDetail,
  formatRentalDate,
  formatWon,
  mapRentalItemRow,
  type RentalItemRow,
} from '../utils/rentalDetails'
import { getErrorMessage } from '../utils/errorMessage'
import Footer from './Footer'
import Header from './Header'
import ProductDetailImage from './ProductDetailImage'

export default function WishlistPage() {
  const { error, itemIds, rentalPeriods, removeItem } = useWishlist()
  const [databaseItems, setDatabaseItems] = useState<RentalDetailRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const staticItemIds = itemIds.filter((itemId) => findRentalDetail(itemId))
  const databaseItemIds = useMemo(
    () => itemIds.filter((itemId) => !findRentalDetail(itemId)),
    [itemIds],
  )

  useEffect(() => {
    let isCurrent = true
    const loadDatabaseItems = async () => {
      if (databaseItemIds.length === 0) {
        setDatabaseItems([])
        setLoadError(null)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setLoadError(null)
      try {
        const { supabaseClient } = await import('../lib/supabseClient')
        const { data, error: queryError } = await supabaseClient
          .from('rental_items')
          .select('*')
          .in('item_id', databaseItemIds)

        if (queryError) throw queryError
        if (isCurrent) {
          setDatabaseItems((data as RentalItemRow[]).map(mapRentalItemRow))
        }
      } catch (loadFailure) {
        if (isCurrent) {
          const message = getErrorMessage(loadFailure)
          setLoadError(
            message
              ? `희망 목록을 불러오지 못했습니다: ${message}`
              : '희망 목록을 불러오지 못했습니다. 다시 시도해 주세요.',
          )
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void Promise.resolve().then(loadDatabaseItems)
    return () => {
      isCurrent = false
    }
  }, [databaseItemIds, retryCount])

  const databaseItemsById = new Map(
    databaseItems.map((item) => [item.itemid, item]),
  )
  const savedItems = itemIds
    .map((itemId) => findRentalDetail(itemId) ?? databaseItemsById.get(itemId))
    .filter((item): item is RentalDetailRecord => item !== undefined)
  const hasSavedIds = staticItemIds.length + databaseItemIds.length > 0

  return (
    <>
      <Header />
      <main className="wishlist-page">
        <div className="wishlist-page-inner">
          <div className="wishlist-page-heading">
            <p className="section-eyebrow">MY WISHLIST</p>
            <h1 className="product-detail-title">희망 목록</h1>
            <p>저장한 물품 {savedItems.length}개</p>
          </div>
          {error && (
            <p className="wishlist-storage-error" role="alert">
              {error}
            </p>
          )}
          {loadError && (
            <div className="wishlist-storage-error" role="alert">
              <p>{loadError}</p>
              <button
                className="product-detail-back"
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                다시 시도
              </button>
            </div>
          )}
          {isLoading ? (
            <p className="wishlist-empty" role="status">
              희망 목록을 불러오는 중...
            </p>
          ) : !hasSavedIds ? (
            <p className="wishlist-empty">아직 희망 목록에 담긴 물품이 없습니다.</p>
          ) : savedItems.length === 0 && !loadError ? (
            <p className="wishlist-empty">저장된 물품 정보를 찾을 수 없습니다.</p>
          ) : (
            <ul className="wishlist-list">
              {savedItems.map((item) => (
                <li key={item.itemid}>
                  <div className="wishlist-item-row">
                    <Link
                      className="wishlist-item-link"
                      to={`/items/${encodeURIComponent(item.itemid)}`}
                    >
                      <ProductDetailImage item={item} variant="thumbnail" />
                      <strong>{item.item_name}</strong>
                    </Link>
                    <WishlistRentalSummary
                      item={item}
                      period={rentalPeriods[item.itemid]}
                    />
                    <button
                      className="wishlist-remove-button"
                      type="button"
                      onClick={() => removeItem(item.itemid)}
                    >
                      삭제
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link className="product-detail-back" to="/#items">
            목록으로
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}

function WishlistRentalSummary({
  item,
  period,
}: {
  item: RentalDetailRecord
  period?: RentalPeriod
}) {
  const estimatedTotal = period
    ? item.daily_price * period.rentalDays
    : item.daily_price

  return (
    <div className="wishlist-rental-summary">
      <div>
        <span>대여 기간</span>
        <strong>
          {period
            ? `${formatRentalDate(period.startDate)} - ${formatRentalDate(period.endDate)}`
            : '기간 미설정'}
        </strong>
      </div>
      <div>
        <span>대여료</span>
        <strong>{formatWon(estimatedTotal)}</strong>
        <small>{period ? `${period.rentalDays}일 예상` : '1일 기준'}</small>
      </div>
    </div>
  )
}
