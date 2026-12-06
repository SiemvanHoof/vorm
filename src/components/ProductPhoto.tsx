import { useState } from 'react'
import { usePhotos } from '../state/photos'
import { ProductArt } from './ProductArt'

/**
 * Foto van het product. Verpakkingsfoto's (Open Food Facts) helemaal in beeld op een lichte achtergrond,
 * Wikipedia-foto's schermvullend. Zonder foto: de tekening.
 * `size` = vaste maat in px; `fill` = vult de breedte van de ouder (vierkant).
 */
export function ProductPhoto({ food, size = 48, rounded = 0.24, fill = false }: { food: string; size?: number; rounded?: number; fill?: boolean }) {
  const photo = usePhotos()[food]
  const [failed, setFailed] = useState(false)
  const box = fill ? { width: '100%', aspectRatio: '1 / 1', borderRadius: 18 } : { width: size, height: size, borderRadius: size * rounded }
  if (!photo || failed) {
    return fill
      ? <div style={{ ...box, display: 'grid', placeItems: 'center', overflow: 'hidden' }}><ProductArt food={food} size={160} rounded={0} /></div>
      : <ProductArt food={food} size={size} rounded={rounded} />
  }
  const pack = photo.source === 'off'
  return (
    <div style={{ ...box, flexShrink: 0, overflow: 'hidden', background: pack ? '#f4f1ee' : '#1b1415', border: '1px solid rgba(255,255,255,.08)', display: 'grid', placeItems: 'center' }}>
      <img src={photo.url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)}
        style={{ width: pack ? '86%' : '100%', height: pack ? '86%' : '100%', objectFit: pack ? 'contain' : 'cover' }} />
    </div>
  )
}
