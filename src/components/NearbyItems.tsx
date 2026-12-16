import type { NearbyItem, RentalCardItem } from '../types/rental'
import RentalCard from './RentalCard'

type NearbyItemsProps = {
  items: NearbyItem[]
  hasItems: boolean
}

function formatDistance(distanceKm: number) {
  return distanceKm < 1
    ? `${Math.round(distanceKm * 1000)}m`
    : `${distanceKm}km`
}

export default function NearbyItems({ items, hasItems }: NearbyItemsProps) {
  return (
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
            총 {items.length}개
          </p>
        </div>
        {!hasItems ? (
          <p className="nearby-search-empty" role="status">
            등록된 물품이 없습니다.
          </p>
        ) : items.length === 0 ? (
          <p className="nearby-search-empty" role="status">
            검색 조건에 맞는 물품이 없습니다.
          </p>
        ) : (
          <div className="nearby-items-grid">
            {items.map((item) => {
              const cardItem: RentalCardItem = {
                itemid: item.itemid,
                category: item.category,
                neighborhood: item.neighborhood,
                distance: formatDistance(item.distanceKm),
                name: item.name,
                description: item.description,
                dailyPrice: item.dailyPrice.toLocaleString('ko-KR'),
                status: item.status,
                illustration: item.illustration,
              }

              return <RentalCard item={cardItem} key={item.itemid} />
            })}
          </div>
        )}
      </div>
    </section>
  )
}
