import { useEffect, useRef, useState } from 'react'

export default function Hero() {
  const [heroCopyHeight, setHeroCopyHeight] = useState<number>()
  const heroCopyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const heroCopy = heroCopyRef.current
    if (!heroCopy) return

    const resizeObserver = new ResizeObserver(([entry]) => {
      if (entry) setHeroCopyHeight(entry.contentRect.height)
    })

    resizeObserver.observe(heroCopy)
    return () => resizeObserver.disconnect()
  }, [])

  return (
    <section className="hero-section" id="home">
      <div className="hero-inner">
        <div className="hero-copy" ref={heroCopyRef}>
          <h1 className="hero-title">
            필요한 물건,
            <br />
            우리 동네에서 빌려요.
          </h1>
          <div className="hero-description">
            <p>
              필요한 물건을 가까이에서 찾으세요
              <br />
              전동드릴, 캠핑용품, 생활 공구까지.
            </p>
            <p>
              잠시 필요한 물건을 우리 동네에서 검색하고 예상 이용 금액을
              확인해보세요.
            </p>
          </div>
          <a className="hero-button" href="#items">
            물품 둘러보기
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M4 10h12m-5-5 5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        <div className="hero-visual">
          <img
            className="hero-image"
            src="/hero-image.png"
            alt="우리 동네에서 대여할 수 있는 물품"
            style={{
              maxHeight: heroCopyHeight ? `${heroCopyHeight}px` : undefined,
            }}
          />
        </div>
      </div>
    </section>
  )
}
