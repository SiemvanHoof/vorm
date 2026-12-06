import { useState } from 'react'
import { usePhotos } from '../state/photos'
import { ProductArt } from './ProductArt'

/** Echte foto van het product (Wikimedia Commons); zonder foto de getekende illustratie. */
export function ProductPhoto({ food, size = 48, rounded = 0.3 }: { food: string; size?: number; rounded?: number }) {
  const photo = usePhotos()[food]
  const [failed, setFailed] = useState(false)
  if (!photo || failed) return <ProductArt food={food} size={size} rounded={rounded} />
  return (
    <img src={photo.url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)}
      width={size} height={size}
      style={{ width: size, height: size, borderRadius: size * rounded, objectFit: 'cover', flexShrink: 0, background: '#1b1415', border: '1px solid rgba(255,255,255,.08)' }} />
  )
}
