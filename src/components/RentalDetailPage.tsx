import { useCallback } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import type { RentalPeriod } from '../types/rental'
import { useWishlist } from '../context/useWishlist'
import { getListReturnPath } from '../utils/navigation'
import { findRentalDetail, getRentalCategoryLabel } from '../utils/rentalDetails'
import Footer from './Footer'
import Header from './Header'
import ProductDetailImage from './ProductDetailImage'
import ProductDetailInfo from './ProductDetailInfo'
import RentalCostCalculator from './RentalCostCalculator'

export default function RentalDetailPage() {
  const { itemid } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const {
    addItem,
    error: wishlistError,
    hasItem,
    setRentalPeriod,
  } = useWishlist()
  const item = findRentalDetail(itemid)
  const returnPath = getListReturnPath(location.state)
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
        {item ? (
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
