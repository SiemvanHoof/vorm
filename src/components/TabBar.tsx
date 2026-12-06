import { IconFood, IconHome, IconPlan, IconStats, IconTrain, IconUser } from './Icons'

export type TabId = 'home' | 'plan' | 'train' | 'eten' | 'stats' | 'profiel'

export const TABS: { id: TabId; label: string; Icon: typeof IconHome }[] = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'plan', label: 'Plan', Icon: IconPlan },
  { id: 'train', label: 'Train', Icon: IconTrain },
  { id: 'eten', label: 'Eten', Icon: IconFood },
  { id: 'stats', label: 'Stats', Icon: IconStats },
  { id: 'profiel', label: 'Profiel', Icon: IconUser },
]

export function TabBar({ active, onChange }: { active: TabId; onChange: (t: TabId) => void }) {
  return (
    <nav className="tabbar" aria-label="Hoofdnavigatie">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} className={`tab ${active === id ? 'active' : ''}`}
          aria-current={active === id ? 'page' : undefined} onClick={() => onChange(id)}>
          <Icon size={22} />
          {label}
        </button>
      ))}
    </nav>
  )
}
