import type { RentalIllustration } from '../types/rental'

export default function ProductIllustration({
  illustration,
}: {
  illustration: RentalIllustration
}) {
  return (
    <svg
      className={`product-illustration product-illustration--${illustration}`}
      viewBox="0 0 400 300"
      role="img"
      aria-label="물품 일러스트"
    >
      <rect className="illustration-background" width="400" height="300" rx="12" />
      <circle className="illustration-sun" cx="320" cy="68" r="26" />
      {illustration === 'drill' && (
        <g className="illustration-tool">
          <path d="M101 129h116l35 25-35 25h-34v44h-42v-44h-40z" />
          <path d="M217 137h45v34h-45z" />
          <path d="M262 145h39v18h-39z" />
          <path d="M119 137h46v16h-46z" />
          <circle cx="185" cy="154" r="10" />
        </g>
      )}
      {illustration === 'tent' && (
        <g className="illustration-camp">
          <path d="m76 222 115-143 133 143H76Z" />
          <path d="m191 79 4 143h129L191 79Z" />
          <path d="m193 152-53 70h56l-3-70Z" />
          <path d="M79 232h246" />
          <path d="m117 222 74-143 89 143" />
        </g>
      )}
      {illustration === 'speaker' && (
        <g className="illustration-audio">
          <rect x="139" y="71" width="122" height="168" rx="22" />
          <circle cx="200" cy="157" r="39" />
          <circle cx="200" cy="157" r="12" />
          <circle cx="200" cy="99" r="5" />
          <path d="M280 117c15 21 15 57 0 78M297 99c25 32 25 82 0 114" />
        </g>
      )}
      {illustration === 'mop' && (
        <g className="illustration-clean">
          <path d="m177 79 46 13-65 128-34-18 53-123Z" />
          <path d="m153 207 49 25-13 25-69-22 33-28Z" />
          <rect x="195" y="65" width="67" height="57" rx="12" />
          <path d="M208 65V51h40v14" />
          <path d="M215 91h27" />
          <path d="M240 149c8-9 8-18 0-27m22 31c11-12 11-27 0-39" />
        </g>
      )}
    </svg>
  )
}
