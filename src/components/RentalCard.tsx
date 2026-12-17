import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { RentalCardItem } from '../types/rental'
import ProductIllustration from './ProductIllustration'

export default function RentalCard({ item }: { item: RentalCardItem }) {
  const [imageFailed, setImageFailed] = useState(false)
  const statusClass =
    item.status === '대여가능'
      ? 'available'
      : item.status === '예약가능'
        ? 'reservable'
        : 'rented'

  return (
    <Link
      className="rental-card-link"
      to={`/items/${encodeURIComponent(item.itemid)}`}
      state={{
        returnTo: `${window.location.pathname}${window.location.search}${window.location.hash}`,
      }}
      aria-label={`${item.name} 상세 보기`}
    >
      <article className="rental-card">
        <div className="rental-card-image">
          {item.imageUrl && !imageFailed ? (
            <img
              className="rental-card-photo"
              src={item.imageUrl}
              alt={item.name}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <ProductIllustration illustration={item.illustration} />
          )}
        </div>
        <div className="rental-card-content">
          <div className="rental-card-meta">
            <span>
              {item.category} <span aria-hidden="true">·</span> {item.neighborhood}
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
            <span className={`rental-status rental-status--${statusClass}`}>
              {item.status}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
