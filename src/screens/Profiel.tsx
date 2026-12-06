import { useRef, useState } from 'react'
import { exportAll, importAll } from '../db'
import { IconDownload, IconUpload } from '../components/Icons'
import { ScreenHeader } from '../components/ui'
import { DislikePicker } from '../components/DislikePicker'
import { Sheet } from '../components/Sheet'
import { FOOD } from '../data/foods'
import { usePhotos } from '../state/photos'
import type { Profile } from '../logic/profile'
import { formatNumber } from '../logic/format'

export function Profiel({ profile, onRedo, onReset, onChange }: { profile: Profile | null; onRedo: () => void; onReset: () => void; onChange: (p: Profile) => void }) {
  const [dislikeOpen, setDislikeOpen] = useState(false)
  const [creditsOpen, setCreditsOpen] = useState(false)
  const photos = usePhotos()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)

  async function doExport() {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `vorm-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg('Back-up gemaakt.')
  }

  async function doImport(file: File) {
    try {
      await importAll(JSON.parse(await file.text()))
      setMsg('Back-up teruggezet.')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Importeren mislukt.')
    }
  }

  return (
    <div className="screen">
      <ScreenHeader eyebrow="Jij" title="Profiel" />

      <section className="glass stack">
        <h2 className="h-s">Je gegevens</h2>
        {profile ? (
          <div className="chips">
            <span className="chip">{profile.age} jaar</span>
            <span className="chip">{profile.heightCm} cm</span>
            <span className="chip">{formatNumber(profile.weightKg ?? 0, 1)} kg</span>
            <span className="chip accent">{{ spiermassa: 'Spiermassa', vetverlies: 'Vet verliezen', recomp: 'Recomp' }[profile.goal ?? 'spiermassa']}</span>
            <span className="chip">{profile.daysPerWeek}× per week</span>
            {profile.focus.map((f) => <span key={f} className="chip">{f}</span>)}
          </div>
        ) : <p className="muted small">Nog niet ingevuld.</p>}
        <p className="muted small">Alles blijft op je eigen telefoon, er is geen account.</p>
        <button className="btn btn-secondary btn-small" onClick={onRedo}>{profile ? 'Antwoorden aanpassen' : 'Vragenlijst invullen'}</button>
      </section>

      {profile && (
        <section className="glass stack" style={{ gap: 10 }}>
          <h2 className="h-s">Lust ik niet</h2>
          <p className="muted small">{profile.dislikes.length ? profile.dislikes.join(', ') : 'Nog niks gekozen.'}</p>
          <button className="btn btn-secondary btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setDislikeOpen(true)}>Lijst aanpassen</button>
          <Sheet open={dislikeOpen} title="Lust ik niet" onClose={() => setDislikeOpen(false)}>
            <p className="muted small">Vink aan wat je niet lust. Je weekmenu past zich meteen aan.</p>
            <DislikePicker value={profile.dislikes} onChange={(v) => onChange({ ...profile, dislikes: v })} />
            <button className="btn btn-primary btn-block" onClick={() => setDislikeOpen(false)}>Klaar</button>
          </Sheet>
        </section>
      )}

      <section className="glass stack" style={{ gap: 12 }}>
        <h2 className="h-s">Back-up</h2>
        <p className="muted small">Bewaar je data als JSON-bestand, of zet een eerdere back-up terug.</p>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn btn-secondary btn-small" onClick={doExport}><IconDownload size={18} /> Exporteren</button>
          <button className="btn btn-secondary btn-small" onClick={() => fileRef.current?.click()}><IconUpload size={18} /> Importeren</button>
          <input ref={fileRef} type="file" accept="application/json" hidden
            onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
        </div>
        {msg && <p className="small" style={{ color: 'var(--success)' }}>{msg}</p>}
      </section>

      <section className="glass stack" style={{ gap: 10 }}>
        <h2 className="h-s">Fotoverantwoording</h2>
        <p className="muted small">Productfoto's komen van Open Food Facts (echte verpakkingen) en Wikimedia Commons, allemaal met een vrije licentie. {Object.keys(photos).length ? `${Object.keys(photos).length} foto's geladen.` : 'Ze worden geladen zodra je online bent.'}</p>
        <button className="btn btn-secondary btn-small" style={{ alignSelf: 'flex-start' }} onClick={() => setCreditsOpen(true)}>Bekijk makers en licenties</button>
        <Sheet open={creditsOpen} title="Fotoverantwoording" onClose={() => setCreditsOpen(false)}>
          {Object.entries(photos).sort(([a], [b]) => (FOOD[a]?.name ?? a).localeCompare(FOOD[b]?.name ?? b)).map(([id, p]) => (
            <p key={id} className="small"><b>{FOOD[id]?.name ?? id}</b>: {p.artist} · <a href={p.page} target="_blank" rel="noreferrer" style={{ color: 'var(--text-2)' }}>{p.license}</a></p>
          ))}
        </Sheet>
      </section>

      <button className="btn btn-secondary" onClick={onReset}>Welkomstscherm opnieuw tonen</button>
      <p className="faint small" style={{ textAlign: 'center' }}>VORM v{__APP_VERSION__}</p>
    </div>
  )
}
