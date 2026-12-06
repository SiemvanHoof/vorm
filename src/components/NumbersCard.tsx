import { useState } from 'react'
import { planFromProfile } from '../logic/energy'
import { formatNumber } from '../logic/format'
import type { Profile } from '../logic/profile'
import { Sheet } from './Sheet'

const r = (n: number) => formatNumber(Math.round(n))

function MacroBar({ label, g, kcal, total, color }: { label: string; g: number; kcal: number; total: number; color: string }) {
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row between small">
        <span>{label}</span>
        <span><b>{r(g)} g</b> <span className="faint">· {Math.round((kcal / total) * 100)}%</span></span>
      </div>
      <div className="progress"><span style={{ width: `${(kcal / total) * 100}%`, background: color }} /></div>
    </div>
  )
}

export function NumbersCard({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false)
  const plan = planFromProfile(profile)
  if (!plan) return null
  const { rmr, factor, tdee, target, macros: m, effectiveGoal } = plan
  const w = profile.weightKg ?? 0
  const goalTxt = { spiermassa: 'spiermassa opbouwen', vetverlies: 'vet verliezen', recomp: 'recomp' }[effectiveGoal]
  const ch = target.weeklyChangeKg
  const kg = (n: number) => `${n > 0 ? '+' : ''}${formatNumber(n, 2)} kg`
  const tempo = ch.min === ch.max ? kg(ch.min) : `${kg(ch.min)} tot ${kg(ch.max)}`

  return (
    <section className="glass stack" style={{ gap: 14 }}>
      <div className="row between">
        <span className="eyebrow">Jouw dagdoel</span>
        <button className="chip chip-btn" onClick={() => setOpen(true)}>Hoe berekend?</button>
      </div>
      <p className="head" style={{ fontSize: 44, fontWeight: 800, lineHeight: 1 }}>
        {r(target.kcal)} <span className="muted" style={{ fontSize: 18, fontWeight: 600 }}>kcal</span>
      </p>
      <p className="muted small">Doel: {goalTxt} · verwacht tempo {tempo} per week</p>
      <MacroBar label="Eiwit" g={m.proteinG} kcal={m.proteinG * 4} total={m.kcal} color="#f5f3f3" />
      <MacroBar label="Koolhydraten" g={m.carbsG} kcal={m.carbsG * 4} total={m.kcal} color="var(--accent)" />
      <MacroBar label="Vet" g={m.fatG} kcal={m.fatG * 9} total={m.kcal} color="var(--warning)" />
      <p className="muted small">Eiwit verdeeld over {m.proteinMoments} momenten van ±{r(m.proteinPerMomentG)} g.</p>
      {target.flooredAtRmr && <p className="info-box">Je doel komt niet lager dan je rustverbruik ({r(rmr)} kcal), ook al zou de berekening lager uitkomen.</p>}
      {target.minorAdjusted && <p className="info-box">Omdat je onder de 18 bent, rekent de app zonder tekort.</p>}

      <Sheet open={open} title="Hoe is dit berekend?" onClose={() => setOpen(false)}>
        <dl className="def" style={{ gridTemplateColumns: '1fr' }}>
          <dt>1. Rustverbruik (RMR): {r(rmr)} kcal</dt>
          <dd>Wat je lichaam verbruikt als je de hele dag stil ligt. Berekend met de formule van Ten Haaf uit je gewicht, lengte, leeftijd en geslacht.</dd>
          <dt>2. Activiteit: × {formatNumber(factor, 2)}</dt>
          <dd>Per dag van de week: rustdag × 1,5 · gym, tennis of hardlopen × 1,7 · voetbal × 1,9. Daarvan het gemiddelde over de week.</dd>
          <dt>3. Dagverbruik (TDEE): {r(tdee)} kcal</dt>
          <dd>Rustverbruik × activiteit. Met dit aantal blijf je ongeveer even zwaar.</dd>
          <dt>4. Jouw doel: {r(target.kcal)} kcal</dt>
          <dd>{effectiveGoal === 'spiermassa'
            ? `Spiermassa: ${profile.experience === 'beginner' ? '15' : '10'}% boven je dagverbruik, zodat je lichaam bouwstof over heeft.`
            : effectiveGoal === 'vetverlies'
              ? `Vet verliezen: tempo 0,75% van je gewicht per week. 1 kg vet ≈ 7700 kcal, dus ${r(tdee - target.kcal)} kcal per dag minder.`
              : 'Recomp: 7,5% onder je dagverbruik. Langzaam vet eraf, terwijl je spieren kunnen groeien.'}{' '}Nooit onder je rustverbruik.</dd>
          <dt>5. Eiwit: {r(m.proteinG)} g</dt>
          <dd>{effectiveGoal === 'spiermassa' ? '1,8' : '2,2'} g per kg lichaamsgewicht ({formatNumber(w, 1)} kg). Bij een tekort hoger, om je spieren te beschermen.</dd>
          <dt>6. Vet: {r(m.fatG)} g</dt>
          <dd>25% van je kcal, en minstens 0,6 g per kg (nodig voor je hormonen).</dd>
          <dt>7. Koolhydraten: {r(m.carbsG)} g</dt>
          <dd>De rest van je kcal. Je brandstof voor zware trainingen en voetbal.</dd>
        </dl>
        <p className="faint small">Dit is een startpunt. Vanaf week 3 kijkt de app naar je echte gewicht en wat je eet, en past je doel elke week met maximaal 150 kcal aan.</p>
      </Sheet>
    </section>
  )
}
