import { useState } from 'react'
import type { RentalDetailRecord } from '../types/rental'
import { getRentalIllustration } from '../utils/rentalDetails'
import ProductIllustration from './ProductIllustration'

export default function ProductDetailImage({
  item,
  variant = 'detail',
}: {
  item: RentalDetailRecord
  variant?: 'detail' | 'thumbnail'
}) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className={`product-detail-image product-detail-image-${variant}`}>
      {imageFailed || !item.image_url ? (
        <ProductIllustration
          illustration={getRentalIllustration(item.category_id)}
        />
      ) : (
        <img
          className="product-detail-photo"
          src={item.image_url}
          alt={item.item_name}
          onError={() => setImageFailed(true)}
        />
      )}
    </div>
  )
}
