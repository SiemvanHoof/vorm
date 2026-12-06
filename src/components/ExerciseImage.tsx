import { EXERCISE_BY_ID } from '../logic/exercises'
import { ExerciseThumb } from './ExerciseThumb'
import { MuscleMap } from './MuscleMap'

/** Afbeelding bij een oefening: spierkaart met rood gemarkeerde spieren + icoontje van de beweging. */
export function ExerciseImage({ id, size = 72 }: { id: string; size?: number }) {
  const ex = EXERCISE_BY_ID[id]
  if (!ex) return null
  if (size < 44) return <ExerciseThumb pattern={ex.pattern} size={size} />
  const w = size * 1.25
  return (
    <div aria-hidden style={{ position: 'relative', width: w, height: size, flexShrink: 0, borderRadius: size * 0.22, overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 30%, #3a2a2c, #161214 85%)', border: '1px solid rgba(255,255,255,.08)',
      display: 'grid', placeItems: 'center' }}>
      <MuscleMap primary={ex.primary} secondary={ex.secondary} size={size * 0.95} />
      <div style={{ position: 'absolute', right: 4, bottom: 4 }}><ExerciseThumb pattern={ex.pattern} size={Math.max(18, size * 0.3)} /></div>
    </div>
  )
}
