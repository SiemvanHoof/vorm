import type { Pattern } from '../logic/exercises'

/** Eigen icoontje per bewegingspatroon. */
const GLYPH: Record<Pattern, string> = {
  borst_druk: 'M3 12h18M6 8v8M18 8v8',
  borst_iso: 'M4 8c4 0 6 4 8 4s4-4 8-4M12 12v6',
  rug_roeien: 'M4 12h10M10 8l4 4-4 4M18 6v12',
  rug_verticaal: 'M5 4h14M12 4v12M8 12l4 4 4-4',
  schouder_druk: 'M12 20V6M8 10l4-4 4 4M5 4h14',
  schouder_zij: 'M12 6a2 2 0 1 0 0 .1M12 9v8M4 11l8-2 8 2',
  schouder_achter: 'M12 6a2 2 0 1 0 0 .1M12 9v8M5 9l7 2 7-2',
  biceps: 'M6 18c0-6 4-10 8-10a4 4 0 0 1 4 4M14 8l2-4',
  triceps: 'M8 4v8a4 4 0 0 0 8 0M16 12v8',
  squat: 'M12 4a2 2 0 1 0 0 .1M12 7v5l-4 4v4M12 12l4 4v4M5 9h14',
  hinge: 'M14 4a2 2 0 1 0 0 .1M13 7l-6 6M7 13v7M13 7l3 13M5 16h14',
  quads_iso: 'M5 8h7v8h7M12 8V4',
  ham_iso: 'M4 12h8l6 6M12 12V8',
  billen: 'M4 16h16M7 16c0-5 2-8 5-8s5 3 5 8',
  kuiten: 'M10 4v10l-2 6h8M14 4v10',
  buik: 'M9 5h6v14H9zM9 10h6M9 15h6M12 5v14',
  onderarm: 'M5 15l8-8 4 4-8 8zM15 5l4 4',
}

export function ExerciseThumb({ pattern, size = 56 }: { pattern: Pattern; size?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.29, flexShrink: 0,
      background: 'linear-gradient(140deg, #7A3208, #1A0F09)', border: '1px solid rgba(255,255,255,.1)',
      display: 'grid', placeItems: 'center' }} aria-hidden>
      <svg width={size * 0.54} height={size * 0.54} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={GLYPH[pattern]} />
      </svg>
    </div>
  )
}
