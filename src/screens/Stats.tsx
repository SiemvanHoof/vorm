import { IconStats } from '../components/Icons'
import { EmptyState, ScreenHeader } from '../components/ui'

export function Stats() {
  return (
    <div className="screen">
      <ScreenHeader eyebrow="Voortgang" title="Stats" />
      <EmptyState icon={<IconStats />} title="Nog geen data"
        text="Hier komen je gewichtslijn (7-daags gemiddelde), kracht per oefening, sets per spier per week en slaap." />
    </div>
  )
}
