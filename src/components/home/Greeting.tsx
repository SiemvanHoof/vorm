import type { Profile } from '../../logic/profile'

export function greetingWord(h = new Date().getHours()) {
  if (h < 6) return 'Goedenacht'
  if (h < 12) return 'Goedemorgen'
  if (h < 18) return 'Goedemiddag'
  return 'Goedenavond'
}

const initials = (name: string) => name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()

/** Begroeting met initialen-avatar, naam (als je die invult in Profiel) en de datum. */
export function Greeting({ profile, onProfile }: { profile: Profile | null; onProfile: () => void }) {
  const name = profile?.name?.trim()
  const d = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })
  const date = d.charAt(0).toUpperCase() + d.slice(1)
  return (
    <header className="row" style={{ gap: 12 }}>
      <button className="avatar" onClick={onProfile} aria-label="Naar je profiel">{name ? initials(name) : 'V'}</button>
      <div className="stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
        <h1 className="h-m">{greetingWord()}{name ? `, ${name.split(' ')[0]}` : ''}!</h1>
        <p className="muted small">{date} · klaar om te trainen?</p>
      </div>
    </header>
  )
}
