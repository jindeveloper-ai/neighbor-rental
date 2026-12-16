import { useEffect, useState } from 'react'
import type { RentalPeriod } from '../types/rental'
import {
  calculateRentalDays,
  addDaysToDateInput,
  formatRentalDate,
  formatWon,
  getTodayDateInputValue,
} from '../utils/rentalDetails'

type RentalCostCalculatorProps = {
  dailyPrice: number
  onRentalPeriodChange: (period: RentalPeriod | null) => void
}

export default function RentalCostCalculator({
  dailyPrice,
  onRentalPeriodChange,
}: RentalCostCalculatorProps) {
  const [startDate, setStartDate] = useState(getTodayDateInputValue)
  const [endDate, setEndDate] = useState(getTodayDateInputValue)
  const rentalDays = calculateRentalDays(startDate, endDate)

  useEffect(() => {
    if (rentalDays === null) {
      onRentalPeriodChange(null)
      return
    }

    onRentalPeriodChange({ startDate, endDate, rentalDays })
  }, [endDate, onRentalPeriodChange, rentalDays, startDate])

  return (
    <section aria-labelledby="rental-calculator-title" className="rental-calculator">
      <h2 id="rental-calculator-title">대여 기간 및 예상 요금</h2>
      <div className="rental-date-fields">
        <label className="rental-date-field">
          <span>대여 시작일</span>
          <input
            aria-label="대여 시작일"
            min={getTodayDateInputValue()}
            onChange={(event) => setStartDate(event.target.value)}
            type="date"
            value={startDate}
          />
        </label>
        <label className="rental-date-field">
          <span>반납 예정일</span>
          <input
            aria-label="반납 예정일"
            max={addDaysToDateInput(startDate, 29)}
            min={startDate || getTodayDateInputValue()}
            onChange={(event) => setEndDate(event.target.value)}
            type="date"
            value={endDate}
          />
        </label>
      </div>

      {rentalDays === null ? (
        <p className="rental-days-error" role="alert">
          INVALID_RENTAL_DAYS: 대여 시작일과 반납일을 확인해 주세요. 기간은 1일
          이상 30일 이하로 설정할 수 있습니다.
        </p>
      ) : (
        <div aria-live="polite" className="rental-estimate">
          <div className="rental-estimate-heading">
            <span>예상 대여료</span>
            <span>{formatRentalDate(startDate)} - {formatRentalDate(endDate)}</span>
          </div>
          <strong>{formatWon(dailyPrice * rentalDays)}</strong>
          <p>실제 결제 금액이 아닌 참고용 예상 금액입니다.</p>
        </div>
      )}
    </section>
  )
}
