import { EXERCISE_BY_ID, MUSCLE_NAME, alternatives, type Available, type Joint } from '../logic/exercises'
import { formatDuration } from '../logic/format'
import type { PlannedExercise } from '../logic/plan'
import { ExerciseThumb } from './ExerciseThumb'
import { MuscleMap } from './MuscleMap'
import { Sheet } from './Sheet'

const EQUIP: Record<string, string> = {
  halterstang: 'Halterstang', dumbbell: 'Dumbbells', machine: 'Machine', kabel: 'Kabel',
  lichaamsgewicht: 'Lichaamsgewicht', kettlebell: 'Kettlebell', elastiek: 'Elastiek',
}

/** Uitleg over een oefening + kiezen van een alternatief. */
export function ExerciseSheet({ open, onClose, exerciseId, planned, available, injured, onSwap }: {
  open: boolean
  onClose: () => void
  exerciseId: string | null
  planned?: PlannedExercise
  available: Available
  injured: Joint[]
  onSwap?: (newId: string) => void
}) {
  const ex = exerciseId ? EXERCISE_BY_ID[exerciseId] : null
  if (!ex) return null
  const alts = alternatives(ex, available, injured).slice(0, 6)
  return (
    <Sheet open={open} title={ex.name} onClose={onClose}>
      <div className="glass" style={{ display: 'grid', placeItems: 'center', padding: '14px 0', background: 'radial-gradient(circle at 50% 30%, #3a2a2c, #161214 85%)' }}>
        <MuscleMap primary={ex.primary} secondary={ex.secondary} size={220} />
        <div className="row small" style={{ gap: 14, marginTop: 6 }}>
          <span className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: '#ff3b3b' }} /> vooral</span>
          <span className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: '#b4484a' }} /> helpt mee</span>
        </div>
      </div>
      <div className="row">
        <ExerciseThumb pattern={ex.pattern} />
        <div className="stack" style={{ gap: 4 }}>
          <p className="small"><b>Vooral:</b> {ex.primary.map((m) => MUSCLE_NAME[m]).join(', ')}</p>
          {ex.secondary.length > 0 && <p className="small muted">Helpt mee: {ex.secondary.map((m) => MUSCLE_NAME[m]).join(', ')}</p>}
          <p className="small faint">{EQUIP[ex.equipment]} · {ex.kind === 'samengesteld' ? 'samengestelde oefening' : 'isolatie-oefening'}</p>
        </div>
      </div>
      <p>{ex.uitleg}</p>
      {planned && (
        <div className="chips">
          <span className="chip">{planned.sets} sets</span>
          <span className="chip">{planned.reps.min}–{planned.reps.max} herhalingen</span>
          <span className="chip">RPE {planned.rpe.min}–{planned.rpe.max}</span>
          <span className="chip">Rust {formatDuration(planned.restSec)}</span>
        </div>
      )}
      {ex.pattern === 'buik' && (
        <p className="info-box">Buiktraining maakt je buikspieren sterker en dikker, maar een zichtbare sixpack komt van een <b>laag vetpercentage</b>. Je kunt niet plaatselijk vet verbranden door buikoefeningen (geen 'spot reduction').</p>
      )}
      {onSwap && alts.length > 0 && <>
        <p className="eyebrow" style={{ marginTop: 6 }}>Vervangen door</p>
        <div className="stack" style={{ gap: 8 }}>
          {alts.map((a) => (
            <button key={a.id} className="option" onClick={() => { onSwap(a.id); onClose() }}>
              <ExerciseThumb pattern={a.pattern} size={40} />
              <span className="stack" style={{ gap: 2 }}>
                <span style={{ fontWeight: 600 }}>{a.name}</span>
                <span className="muted small">{EQUIP[a.equipment]}{a.equipment === ex.equipment ? ' · zelfde materiaal' : ''}</span>
              </span>
            </button>
          ))}
        </div>
      </>}
    </Sheet>
  )
}
