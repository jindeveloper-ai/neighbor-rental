import { createContext } from 'react'
import type { RentalPeriod } from '../types/rental'

export type WishlistState = {
  itemIds: string[]
  error: string | null
  rentalPeriods: Record<string, RentalPeriod>
}

export type WishlistContextValue = WishlistState & {
  addItem: (itemId: string) => boolean
  hasItem: (itemId: string) => boolean
  removeItem: (itemId: string) => boolean
  setRentalPeriod: (itemid: string, period: RentalPeriod | null) => void
}

export const WishlistContext = createContext<WishlistContextValue | null>(null)
