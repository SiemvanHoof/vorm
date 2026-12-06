import { IconFood } from '../components/Icons'
import { EmptyState, ScreenHeader } from '../components/ui'
import type { Profile } from '../logic/profile'
import type { Nutrition } from '../state/useNutrition'
import { Voeding } from './Voeding'

export function Eten({ profile, nutrition }: { profile: Profile | null; nutrition: Nutrition }) {
  return (
    <div className="screen">
      <ScreenHeader eyebrow="Weekmenu" title="Eten" />
      {profile && nutrition.target
        ? <Voeding profile={profile} n={nutrition} />
        : <EmptyState icon={<IconFood />} title="Nog geen menu" text="Vul eerst de vragenlijst in, dan staat hier je weekmenu met boodschappenlijst." />}
    </div>
  )
}
