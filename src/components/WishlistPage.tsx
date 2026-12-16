import { Link } from 'react-router-dom'
import { useWishlist } from '../context/useWishlist'
import type { RentalDetailRecord, RentalPeriod } from '../types/rental'
import { findRentalDetail, formatRentalDate, formatWon } from '../utils/rentalDetails'
import Footer from './Footer'
import Header from './Header'
import ProductDetailImage from './ProductDetailImage'

export default function WishlistPage() {
  const { error, itemIds, rentalPeriods, removeItem } = useWishlist()
  const savedItems = itemIds
    .map(findRentalDetail)
    .filter((item): item is RentalDetailRecord => item !== undefined)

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
          {savedItems.length === 0 ? (
            <p className="wishlist-empty">아직 희망 목록에 담긴 물품이 없습니다.</p>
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
