import { useEffect, useState, type ReactNode } from 'react'
import { BodyFatArt } from '../components/BodyFatArt'
import { ChipChoice, DayPicker, MultiChips, Options, Stepper } from '../components/form'
import { DislikePicker } from '../components/DislikePicker'
import { GenderCards } from '../components/GenderCards'
import { RulerSlider } from '../components/RulerSlider'
import { WheelPicker } from '../components/WheelPicker'
import { setSetting } from '../db'
import {
  BODY_FAT_RANGES, MAX_AGE, MIN_AGE, WEEKDAYS_LONG, bmi, deficitAllowed, inRange,
  type Profile, type SportType,
} from '../logic/profile'
import { formatNumber } from '../logic/format'

type Setter = <K extends keyof Profile>(key: K, value: Profile[K]) => void

interface Step {
  id: string
  title: string
  help?: string
  show?: (p: Profile) => boolean
  valid?: (p: Profile) => boolean
  render: (p: Profile, set: Setter) => ReactNode
}

const FOCUS = ['Borst', 'Rug', 'Schouders', 'Biceps', 'Triceps', 'Onderarmen', 'Buik', 'Benen', 'Billen', 'Kuiten']
const EQUIPMENT = ['Dumbbells', 'Halterstang + rek', 'Bank', 'Optrekstang', 'Elastieken', 'Kettlebell', 'Alleen lichaamsgewicht']
const INJURIES = ['Geen', 'Schouder', 'Elleboog', 'Pols', 'Nek', 'Onderrug', 'Heup', 'Knie', 'Enkel']
const DRINKS = ['Bier', 'Wijn', 'Mixdrankjes', 'Shotjes']
const ALLERGIES = ['Geen', 'Pinda', 'Noten', 'Gluten', 'Lactose', 'Melk (koemelkeiwit)', 'Ei', 'Soja', 'Vis', 'Schaaldieren', 'Sesam', 'Selderij', 'Mosterd']
const SPORTS: { type: SportType; label: string }[] = [
  { type: 'voetbaltraining', label: 'Voetbaltraining' },
  { type: 'voetbalwedstrijd', label: 'Voetbalwedstrijd' },
  { type: 'tennis', label: 'Tennis' },
  { type: 'hardlopen', label: 'Hardlopen' },
]

const STEPS: Step[] = [
  {
    id: 'age', title: 'Hoe oud ben je?',
    help: 'Je leeftijd telt mee in de berekening van wat je lichaam in rust verbruikt.',
    valid: (p) => inRange(p.age, MIN_AGE, MAX_AGE),
    render: (p, set) => <>
      <WheelPicker value={p.age} onChange={(v) => set('age', v)} unit="jaar" label="Leeftijd" startAt={18} min={MIN_AGE} max={MAX_AGE} />
      {p.age !== null && p.age < 18 && p.age >= MIN_AGE && (
        <p className="info-box">Onder de 18 maakt VORM geen plan om af te vallen; je lichaam groeit nog. Je krijgt wel een plan voor spieropbouw.</p>
      )}
    </>,
  },
  {
    id: 'sex', title: 'Wat is je geslacht?',
    help: 'Nodig voor de rekenformule van je verbruik. Mannen en vrouwen verbruiken gemiddeld iets anders.',
    valid: (p) => p.sex !== null,
    render: (p, set) => <GenderCards value={p.sex} onChange={(v) => { if (v !== p.sex) { set('sex', v); set('bodyFat', null) } }} />,
  },
  {
    id: 'height', title: 'Hoe lang ben je?',
    valid: (p) => inRange(p.heightCm, 120, 230),
    help: 'Scroll het wiel of tik op het getal om het te typen.',
    render: (p, set) => <WheelPicker value={p.heightCm} onChange={(v) => set('heightCm', v)} unit="cm" label="Lengte" startAt={175} min={120} max={230} />,
  },
  {
    id: 'weight', title: 'Hoeveel weeg je?',
    help: 'Het liefst \'s ochtends, na het plassen en vóór het eten. Een schatting is nu ook goed.',
    valid: (p) => inRange(p.weightKg, 35, 250),
    render: (p, set) => {
      const b = p.weightKg && p.heightCm ? bmi(p.weightKg, p.heightCm) : null
      return <>
        <RulerSlider value={p.weightKg} onChange={(v) => set('weightKg', v)} unit="kg" label="Gewicht" startAt={70} min={35} max={250} />
        {b !== null && b < 18.5 && (
          <p className="info-box">Je BMI is {formatNumber(b, 1)}, dat is onder 18,5 (ondergewicht). Overleg met een huisarts of diëtist voordat je met een voedingsplan begint.</p>
        )}
      </>
    },
  },
  {
    id: 'bodyfat', title: 'Welk plaatje lijkt het meest op jou?',
    help: 'Een schatting van je vetpercentage. Twijfel je tussen twee? Kies de hoogste. Je hoeft het niet precies te weten.',
    valid: (p) => p.bodyFat !== null,
    render: (p, set) => <Options value={p.bodyFat} onChange={(v) => set('bodyFat', v)}
      options={[
        ...BODY_FAT_RANGES[p.sex ?? 'man'].map((r) => ({ value: r.id, label: r.label, desc: r.desc, icon: <BodyFatArt level={r.level} /> })),
        { value: 'onbekend', label: 'Weet ik niet', desc: 'Geen probleem, de app rekent dan zonder' },
      ]} />,
  },
  {
    id: 'goal', title: 'Wat is je doel?',
    help: 'Voor een sixpack moet je vetpercentage laag zijn. Spieren maken én vet verliezen kan, maar gaat het snelst als je één ding tegelijk doet.',
    valid: (p) => p.goal !== null && (p.goal === 'spiermassa' || deficitAllowed(p.age)),
    render: (p, set) => {
      const ok = deficitAllowed(p.age)
      return <ChipChoice value={p.goal} onChange={(v) => set('goal', v)} options={[
        { value: 'spiermassa', label: 'Spiermassa opbouwen', desc: 'Iets meer eten dan je verbruikt (bulk). Snelste spiergroei.' },
        { value: 'vetverlies', label: 'Vet verliezen', desc: ok ? 'Minder eten dan je verbruikt (cut), spieren behouden.' : 'Niet beschikbaar onder de 18.', disabled: !ok },
        { value: 'recomp', label: 'Allebei tegelijk (recomp)', desc: ok ? 'Licht tekort: langzaam vet eraf, spieren erbij. Werkt vooral bij beginners.' : 'Niet beschikbaar onder de 18.', disabled: !ok },
      ]} />
    },
  },
  {
    id: 'date', title: 'Wanneer wil je je doel bereiken?',
    help: 'Standaard staat hier het begin van de zomer. De app gebruikt dit om te laten zien of je op schema ligt.',
    valid: (p) => !!p.targetDate && new Date(p.targetDate) > new Date(),
    render: (p, set) => <input className="text-input" type="date" value={p.targetDate}
      min={new Date().toISOString().slice(0, 10)} onChange={(e) => set('targetDate', e.target.value)}
      style={{ fontSize: 20, textAlign: 'center' }} />,
  },
  {
    id: 'focus', title: 'Welke spieren wil je extra laten groeien?',
    help: 'Kies er een paar. Die krijgen 4 sets per week extra. Alle andere spieren train je ook gewoon.',
    valid: (p) => p.focus.length > 0,
    render: (p, set) => <MultiChips value={p.focus} onChange={(v) => set('focus', v)} options={FOCUS} />,
  },
  {
    id: 'experience', title: 'Hoe lang train je al serieus?',
    help: 'Serieus = vast schema, meerdere keren per week. Hierop bepaalt de app hoeveel sets je per spier doet.',
    valid: (p) => p.experience !== null,
    render: (p, set) => <Options value={p.experience} onChange={(v) => set('experience', v)} options={[
      { value: 'beginner', label: 'Beginner', desc: 'Minder dan 1 jaar' },
      { value: 'gemiddeld', label: 'Gemiddeld', desc: '1 tot 3 jaar' },
      { value: 'gevorderd', label: 'Gevorderd', desc: 'Meer dan 3 jaar' },
    ]} />,
  },
  {
    id: 'schedule', title: 'Hoe vaak en hoe lang wil je trainen?',
    help: 'Alleen de sportschool, dus zonder voetbal of tennis. Wees eerlijk: liever 3× écht dan 5× half.',
    render: (p, set) => {
      const split: Record<number, string> = { 2: 'Full body A/B', 3: 'Full body A/B/C', 4: 'Upper/lower ×2', 5: 'Upper/lower + push/pull/legs', 6: 'Push/pull/legs ×2' }
      return <div className="glass stack" style={{ gap: 18 }}>
        <Stepper label="Dagen per week" value={p.daysPerWeek} min={2} max={6} onChange={(v) => set('daysPerWeek', v)} />
        <Stepper label="Minuten per keer" value={p.minutesPerSession} min={30} max={120} step={15} onChange={(v) => set('minutesPerSession', v)} />
        <p className="muted small">Jouw schema-indeling: <b style={{ color: 'var(--text)' }}>{split[p.daysPerWeek]}</b></p>
      </div>
    },
  },
  {
    id: 'location', title: 'Waar train je?',
    valid: (p) => p.location !== null && (p.location === 'gym' || p.equipment.length > 0),
    render: (p, set) => <>
      <Options value={p.location} onChange={(v) => set('location', v)} options={[
        { value: 'gym', label: 'Sportschool', desc: 'Alle apparaten, halters en kabels' },
        { value: 'thuis', label: 'Thuis', desc: 'Met wat je zelf hebt' },
      ]} />
      {p.location === 'thuis' && <>
        <p className="h-s" style={{ marginTop: 8 }}>Wat heb je thuis?</p>
        <MultiChips value={p.equipment} onChange={(v) => set('equipment', v)} options={EQUIPMENT} />
      </>}
    </>,
  },
  {
    id: 'sports', title: 'Doe je nog andere sporten?',
    help: 'Kies de vaste dagen. De app plant zware beentraining niet vlak voor een wedstrijd en telt het mee in je verbruik. Niks? Ga gewoon door.',
    render: (p, set) => <div className="stack" style={{ gap: 12 }}>
      {SPORTS.map(({ type, label }) => (
        <div key={type} className="glass stack" style={{ gap: 10, padding: 14 }}>
          <span style={{ fontWeight: 600 }}>{label}</span>
          <DayPicker value={p.sports[type]} onChange={(v) => set('sports', { ...p.sports, [type]: v })} />
        </div>
      ))}
    </div>,
  },
  {
    id: 'schoolwork', title: 'Wanneer heb je school of werk?',
    help: 'Op die dagen krijg je een snel ontbijt en een lunch en tussendoortjes die je makkelijk meeneemt. Geen school of werk? Ga gewoon door.',
    render: (p, set) => <div className="stack" style={{ gap: 14 }}>
      <div className="glass stack" style={{ gap: 10, padding: 14 }}>
        <span style={{ fontWeight: 600 }}>School</span>
        <DayPicker value={p.schoolDays ?? []} onChange={(v) => set('schoolDays', v)} />
      </div>
      <div className="glass stack" style={{ gap: 10, padding: 14 }}>
        <span style={{ fontWeight: 600 }}>Werk</span>
        <DayPicker value={p.workDays ?? []} onChange={(v) => set('workDays', v)} />
      </div>
      <p className="h-s" style={{ marginTop: 4 }}>Hoeveel tijd heb je dan 's ochtends voor je ontbijt?</p>
      <Options value={p.busyBreakfastMax ?? 5} onChange={(v) => set('busyBreakfastMax', v)} options={[
        { value: 2, label: 'Bijna geen (± 2 min)', desc: 'Pakken en gaan, of de avond ervoor klaarzetten' },
        { value: 5, label: 'Even (± 5 min)', desc: 'Snel iets in een kom of op brood' },
        { value: 10, label: 'Rustig (± 10 min)', desc: 'Ook een eitje bakken lukt' },
      ]} />
    </div>,
  },
  {
    id: 'injuries', title: 'Heb je blessures of pijntjes?',
    help: 'De app kiest dan oefeningen die die plek ontzien. Bij echte pijn: eerst naar een fysio.',
    valid: (p) => p.injuries.length > 0,
    render: (p, set) => <>
      <MultiChips value={p.injuries} onChange={(v) => set('injuries', v)} options={INJURIES} exclusive="Geen" />
      {p.injuries.length > 0 && !p.injuries.includes('Geen') && (
        <input className="text-input" placeholder="Toelichting (optioneel), bijv. 'pijn bij boven het hoofd drukken'"
          value={p.injuryNote} onChange={(e) => set('injuryNote', e.target.value)} />
      )}
    </>,
  },
  {
    id: 'sleep', title: 'Hoeveel slaap je gemiddeld?',
    help: 'Spieren groeien vooral als je slaapt. 7–9 uur is ideaal.',
    render: (p, set) => <div className="glass">
      <Stepper label="Uren per nacht" value={p.sleepHours} min={4} max={11} step={0.5}
        format={(n) => formatNumber(n, n % 1 ? 1 : 0)} onChange={(v) => set('sleepHours', v)} />
    </div>,
  },
  {
    id: 'out', title: 'Hoe vaak ga je uit?',
    help: 'Geen oordeel: de app houdt er rekening mee in je planning en je eten, zodat het je doel niet in de weg zit.',
    valid: (p) => p.outFrequency !== null,
    render: (p, set) => <Options value={p.outFrequency} onChange={(v) => set('outFrequency', v)} options={[
      { value: 'nooit', label: 'Bijna nooit' },
      { value: 'maandelijks', label: '1–2× per maand' },
      { value: 'wekelijks', label: 'Ongeveer 1× per week' },
      { value: 'vaker', label: 'Vaker dan 1× per week' },
    ]} />,
  },
  {
    id: 'outDetails', title: 'Hoe ziet een avondje uit eruit?',
    show: (p) => p.outFrequency !== null && p.outFrequency !== 'nooit',
    valid: (p) => p.outDays.length > 0 && p.outDrinkTypes.length > 0,
    render: (p, set) => <div className="stack" style={{ gap: 18 }}>
      <div className="stack"><p className="h-s">Op welke dag meestal?</p><DayPicker value={p.outDays} onChange={(v) => set('outDays', v)} /></div>
      <div className="glass"><Stepper label="Drankjes per avond" value={p.outDrinks} min={1} max={20} onChange={(v) => set('outDrinks', v)} /></div>
      <div className="stack"><p className="h-s">Wat drink je dan?</p><MultiChips value={p.outDrinkTypes} onChange={(v) => set('outDrinkTypes', v)} options={DRINKS} /></div>
    </div>,
  },
  {
    id: 'dislikes', title: 'Wat lust je niet?',
    help: 'Vink aan wat je niet lust. Het komt nooit in je menu: de app kiest automatisch iets vergelijkbaars. Later aan te passen onder Profiel.',
    render: (p, set) => <DislikePicker value={p.dislikes} onChange={(v) => set('dislikes', v)} />,
  },
  {
    id: 'allergies', title: 'Heb je allergieën?',
    help: 'Dit is een harde filter: zit het in een ingrediënt, dan komt het gerecht nooit in je menu.',
    valid: (p) => p.allergies.length > 0,
    render: (p, set) => <MultiChips value={p.allergies} onChange={(v) => set('allergies', v)} options={ALLERGIES} exclusive="Geen" />,
  },
  {
    id: 'diet', title: 'Eet je op een bepaalde manier?',
    render: (p, set) => <Options value={p.diet} onChange={(v) => set('diet', v)} options={[
      { value: 'geen', label: 'Ik eet alles' },
      { value: 'vegetarisch', label: 'Vegetarisch', desc: 'Geen vlees en vis' },
      { value: 'pescotarisch', label: 'Pescotarisch', desc: 'Geen vlees, wel vis' },
      { value: 'veganistisch', label: 'Veganistisch', desc: 'Niets van dieren' },
      { value: 'halal', label: 'Halal' },
      { value: 'geen-varken', label: 'Geen varkensvlees' },
    ]} />,
  },
  {
    id: 'meals', title: 'Hoeveel keer per dag eet je?',
    help: 'Tussendoortjes tellen mee. Bij 4 of meer kan je eiwit mooi verdeeld worden over de dag, wat beter is voor spiergroei.',
    render: (p, set) => <div className="glass">
      <Stepper label="Eetmomenten" value={p.mealsPerDay} min={2} max={6} onChange={(v) => set('mealsPerDay', v)} />
    </div>,
  },
  {
    id: 'cooking', title: 'Hoe goed kun je koken?',
    valid: (p) => p.cookingLevel !== null,
    render: (p, set) => <Options value={p.cookingLevel} onChange={(v) => set('cookingLevel', v)} options={[
      { value: 'basis', label: 'Basis', desc: 'Simpel en snel, max. ~15 minuten' },
      { value: 'gemiddeld', label: 'Gemiddeld', desc: 'Gewone avondmaaltijden lukken prima' },
      { value: 'goed', label: 'Goed', desc: 'Ik vind koken leuk, mag wat uitgebreider' },
    ]} />,
  },
]

function Summary({ p }: { p: Profile }) {
  const goal = { spiermassa: 'Spiermassa opbouwen', vetverlies: 'Vet verliezen', recomp: 'Recomp' }
  const sportsTxt = SPORTS.filter((s) => p.sports[s.type].length)
    .map((s) => `${s.label} (${p.sports[s.type].map((d) => WEEKDAYS_LONG[d]).join(', ')})`).join(' · ') || 'Geen'
  const rows: [string, string][] = [
    ['Over jou', `${p.age} jaar · ${p.sex} · ${p.heightCm} cm · ${formatNumber(p.weightKg ?? 0, 1)} kg`],
    ['Doel', `${p.goal ? goal[p.goal] : '-'} · vóór ${new Date(p.targetDate).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}`],
    ['Focus', p.focus.join(', ')],
    ['Training', `${p.daysPerWeek}× per week · ${p.minutesPerSession} min · ${p.location === 'gym' ? 'sportschool' : 'thuis'} · ${p.experience}`],
    ['Andere sporten', sportsTxt],
    ['School / werk', [(p.schoolDays ?? []).length ? `school: ${(p.schoolDays ?? []).map((d) => WEEKDAYS_LONG[d]).join(', ')}` : '', (p.workDays ?? []).length ? `werk: ${(p.workDays ?? []).map((d) => WEEKDAYS_LONG[d]).join(', ')}` : ''].filter(Boolean).join(' · ') || 'Geen'],
    ['Blessures', p.injuries.join(', ')],
    ['Slaap', `${formatNumber(p.sleepHours, p.sleepHours % 1 ? 1 : 0)} uur`],
    ['Uitgaan', p.outFrequency === 'nooit' ? 'Bijna nooit' : `${p.outDays.map((d) => WEEKDAYS_LONG[d]).join(', ')} · ~${p.outDrinks} drankjes (${p.outDrinkTypes.join(', ').toLowerCase()})`],
    ['Lust niet', p.dislikes.join(', ') || 'Niks'],
    ['Allergieën', p.allergies.join(', ')],
    ['Eten', `${p.diet === 'geen' ? 'Alles' : p.diet} · ${p.mealsPerDay}× per dag · koken: ${p.cookingLevel}`],
  ]
  return (
    <div className="stack" style={{ gap: 10 }}>
      {rows.map(([k, v]) => (
        <div key={k} className="glass" style={{ padding: 14 }}>
          <p className="faint small">{k}</p>
          <p style={{ marginTop: 2 }}>{v}</p>
        </div>
      ))}
      <p className="faint small" style={{ textAlign: 'center', marginTop: 6 }}>
        VORM geeft algemene adviezen op basis van onderzoek en is geen medisch advies. Twijfel je over je gezondheid, ga dan naar een huisarts of diëtist.
      </p>
    </div>
  )
}

export function Questionnaire({ initial, startStep = 0, onDone, onExit }: {
  initial: Profile; startStep?: number; onDone: (p: Profile) => void; onExit: () => void
}) {
  const [p, setP] = useState<Profile>(initial)
  const steps = STEPS.filter((s) => !s.show || s.show(p))
  const [i, setI] = useState(Math.min(startStep, steps.length))
  const isSummary = i >= steps.length
  const step = steps[i]

  useEffect(() => { setSetting('profileDraft', p); setSetting('qStep', i) }, [p, i])
  useEffect(() => { scrollTo({ top: 0 }) }, [i])

  const set: Setter = (key, value) => setP((prev) => {
    const next = { ...prev, [key]: value }
    // Onder 18 nooit een tekort-doel
    if (key === 'age' && !deficitAllowed(next.age) && next.goal !== 'spiermassa') next.goal = null
    return next
  })
  const canNext = isSummary || !step.valid || step.valid(p)

  return (
    <div className="screen" style={{ minHeight: '100dvh', paddingBottom: 'calc(var(--safe-bottom) + 110px)' }}>
      <div className="progress thin" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length + 1} aria-valuenow={i + 1} aria-label={`Vraag ${Math.min(i + 1, steps.length + 1)} van ${steps.length + 1}`}>
        <span style={{ width: `${((i + 1) / (steps.length + 1)) * 100}%` }} />
      </div>
      <p className="faint small" style={{ textAlign: 'center', marginTop: -6 }}>{Math.min(i + 1, steps.length + 1)} van {steps.length + 1}</p>

      <div key={isSummary ? 'summary' : step.id} className="stack" style={{ gap: 18, marginTop: 8, animation: 'fade-in .3s ease both' }}>
        <div className="stack q-head">
          <h1 className="h-l">{isSummary ? 'Klopt dit?' : step.title}</h1>
          {!isSummary && step.help && <p className="muted">{step.help}</p>}
        </div>
        {isSummary ? <Summary p={p} /> : step.render(p, set)}
        {isSummary && <p className="muted small">Iets aanpassen? Gebruik de terugknop.</p>}
      </div>

      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, padding: '16px 20px calc(var(--safe-bottom) + 16px)',
        background: 'linear-gradient(0deg, var(--bg) 60%, transparent)' }}>
        <div className="row between" style={{ maxWidth: 440, margin: '0 auto', gap: 12 }}>
          <button className="icon-btn q-back" aria-label={i === 0 ? 'Stoppen' : 'Vorige vraag'} onClick={() => (i === 0 ? onExit() : setI(i - 1))}>←</button>
          <button className={`btn ${isSummary ? 'btn-accent' : 'btn-secondary'} q-next`} disabled={!canNext}
            onClick={() => (isSummary ? onDone({ ...p, completedAt: new Date().toISOString() }) : setI(i + 1))}>
            {isSummary ? 'Klopt, maak mijn plan' : 'Volgende'} <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </div>
  )
}
