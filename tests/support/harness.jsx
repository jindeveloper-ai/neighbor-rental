import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useWishlist } from '../../src/context/useWishlist'
import { WishlistProvider } from '../../src/context/WishlistProvider'
import NearbyItems from '../../src/components/NearbyItems'

function WishlistActions() {
  const { addItem, error, hasItem, itemIds } = useWishlist()
  const [itemid, setItemid] = useState('item-001')

  return (
    <main>
      <label>
        물품 ID
        <input
          aria-label="물품 ID"
          onChange={(event) => setItemid(event.target.value)}
          value={itemid}
        />
      </label>
      <button onClick={() => addItem(itemid)} type="button">
        테스트 물품 추가
      </button>
      <output aria-label="저장된 물품 ID">
        {JSON.stringify(itemIds)}
      </output>
      <p>{hasItem(itemid) ? '추가됨' : '미추가'}</p>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}

function EmptyNearbyItems() {
  return <NearbyItems hasItems={false} items={[]} />
}

const mode = new URLSearchParams(window.location.search).get('mode')
const app =
  mode === 'empty-list' ? (
    <EmptyNearbyItems />
  ) : (
    <WishlistProvider>
      <WishlistActions />
    </WishlistProvider>
  )

createRoot(document.getElementById('root')).render(app)

export { EmptyNearbyItems, WishlistActions }
