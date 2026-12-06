import { IconPlan } from '../components/Icons'
import { EmptyState, ScreenHeader } from '../components/ui'

const DAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']

export function Plan() {
  const todayIdx = (new Date().getDay() + 6) % 7
  return (
    <div className="screen">
      <ScreenHeader eyebrow="Deze week" title="Plan" />
      <div className="row" style={{ gap: 6 }}>
        {DAYS.map((d, i) => (
          <div key={d} className={`glass ${i === todayIdx ? 'strong' : ''}`}
            style={{ flex: 1, padding: '12px 0', borderRadius: 18, textAlign: 'center',
              borderColor: i === todayIdx ? 'rgba(224,48,58,.5)' : undefined }}>
            <p className="faint small">{d}</p>
            <p className="head" style={{ fontWeight: 700, marginTop: 4 }}>·</p>
          </div>
        ))}
      </div>
      <EmptyState icon={<IconPlan />} title="Je weekplan komt hier"
        text="Trainingen, voetbal, wedstrijden, uitgaan en je dagmenu — alles op één tijdlijn. Volgt na de vragenlijst." />
    </div>
  )
}
