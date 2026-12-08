import { useRef, useState } from 'react'
import { exportAll, importAll } from '../db'
import { IconDownload, IconUpload } from '../components/Icons'
import { ScreenHeader } from '../components/ui'
import { DislikePicker } from '../components/DislikePicker'
import { DayPicker } from '../components/form'
import { Sheet } from '../components/Sheet'
import type { Profile } from '../logic/profile'
import { formatNumber } from '../logic/format'

export function Profiel({ profile, onRedo, onReset, onChange }: { profile: Profile | null; onRedo: () => void; onReset: () => void; onChange: (p: Profile) => void }) {
  const [dislikeOpen, setDislikeOpen] = useState(false)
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
        {profile && (
          <label className="stack" style={{ gap: 6 }}>
            <span className="muted small">Je voornaam (voor de begroeting op Home, mag leeg)</span>
            <input className="text-input" defaultValue={profile.name ?? ''} placeholder="Bijv. Siem" maxLength={30} autoComplete="given-name"
              onBlur={(e) => onChange({ ...profile, name: e.target.value.trim() || undefined })} />
          </label>
        )}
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
        <section className="glass stack" style={{ gap: 12 }}>
          <h2 className="h-s">Mijn week</h2>
          <p className="muted small">Op school- en werkdagen krijg je een snel ontbijt en een lunch en tussendoortjes om mee te nemen.</p>
          <span className="small" style={{ fontWeight: 600 }}>School</span>
          <DayPicker value={profile.schoolDays ?? []} onChange={(v) => onChange({ ...profile, schoolDays: v })} />
          <span className="small" style={{ fontWeight: 600 }}>Werk</span>
          <DayPicker value={profile.workDays ?? []} onChange={(v) => onChange({ ...profile, workDays: v })} />
          <span className="small" style={{ fontWeight: 600 }}>Tijd voor ontbijt op die dagen</span>
          <div className="chips">
            {[2, 5, 10].map((m) => (
              <button key={m} className={`chip chip-btn ${(profile.busyBreakfastMax ?? 5) === m ? 'on' : ''}`} onClick={() => onChange({ ...profile, busyBreakfastMax: m })}>± {m} min</button>
            ))}
          </div>
        </section>
      )}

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

      <button className="btn btn-secondary" onClick={onReset}>Welkomstscherm opnieuw tonen</button>
      <p className="faint small" style={{ textAlign: 'center' }}>VORM v{__APP_VERSION__}</p>
    </div>
  )
}
