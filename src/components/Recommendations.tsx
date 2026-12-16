import { recommendations } from '../data/rentals'
import RentalCard from './RentalCard'

export default function Recommendations() {
  return (
    <section
      className="recommendations-section"
      id="browse"
      aria-labelledby="recommendations-title"
    >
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
            <RentalCard item={item} key={item.name} />
          ))}
        </div>
      </div>
    </section>
  )
}
