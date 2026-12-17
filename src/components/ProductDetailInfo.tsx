import type { RentalDetailRecord } from '../types/rental'
import { formatWon, getRentalCategoryLabel } from '../utils/rentalDetails'

export default function ProductDetailInfo({
  item,
}: {
  item: RentalDetailRecord
}) {
  const rentalStatus = item.rental_status ?? '대여가능'
  const rentalStatusClass =
    rentalStatus === '대여가능'
      ? 'is-available'
      : rentalStatus === '예약가능'
        ? 'is-reservable'
        : 'is-rented'

  return (
    <section className="product-detail-info" aria-label="물품 핵심 정보">
      <div className="product-detail-badges">
        <span className="product-detail-category-badge">
          {getRentalCategoryLabel(item.category_id)}
          <span> · {item.category_id}</span>
        </span>
        <span
          className={`product-condition product-condition--${item.condition === '새 상품 수준' ? 'new' : item.condition === '양호' ? 'good' : 'used'}`}
        >
          {item.condition}
        </span>
        <span className={`product-rental-status ${rentalStatusClass}`}>
          {rentalStatus}
        </span>
      </div>
      <p className="product-detail-id">물품 코드: {item.itemid}</p>
      <p className="product-detail-description">{item.description}</p>
      <section
        aria-label="사용 시 주의 사항"
        className="product-usage-precautions"
      >
        <h2>사용 시 주의 사항</h2>
        <p>{item.usage_precautions ?? '등록된 주의 사항이 없습니다.'}</p>
      </section>
      <dl className="product-detail-facts">
        <div>
          <dt>하루 대여료</dt>
          <dd className="product-detail-price">
            {formatWon(item.daily_price)}
            <span> / 일</span>
          </dd>
        </div>
      </dl>
    </section>
  )
}
