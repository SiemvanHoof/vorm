import { useState } from 'react'
import { IconFood } from '../components/Icons'
import { EmptyState, ScreenHeader } from '../components/ui'
import type { Profile } from '../logic/profile'
import type { Nutrition } from '../state/useNutrition'
import { Producten } from './Producten'
import { Voeding } from './Voeding'

export function Eten({ profile, nutrition, onProfile }: { profile: Profile | null; nutrition: Nutrition; onProfile: (p: Profile) => void }) {
  const [view, setView] = useState<'menu' | 'producten'>('menu')
  return (
    <div className="screen">
      <ScreenHeader eyebrow={view === 'menu' ? 'Weekmenu' : 'Alle producten'} title="Eten" />
      <div className="segmented" role="tablist">
        {(['menu', 'producten'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
            {v === 'menu' ? 'Menu' : 'Producten'}
          </button>
        ))}
      </div>
      {view === 'producten'
        ? <Producten dislikes={profile?.dislikes ?? []} onDislikes={(d) => profile && onProfile({ ...profile, dislikes: d })} />
        : profile && nutrition.target
          ? <Voeding profile={profile} n={nutrition} />
          : <EmptyState icon={<IconFood />} title="Nog geen menu" text="Vul eerst de vragenlijst in, dan staat hier je weekmenu met boodschappenlijst." />}
    </div>
  )
}
