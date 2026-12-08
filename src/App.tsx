import { useEffect, useMemo, useState } from 'react'
import { TabBar, TABS, type TabId } from './components/TabBar'
import { getSetting, setSetting } from './db'
import { planFromProfileTraining } from './logic/plan'
import { emptyProfile, type Profile } from './logic/profile'
import { Eten } from './screens/Eten'
import { Home } from './screens/Home'
import { Plan } from './screens/Plan'
import { Profiel } from './screens/Profiel'
import { Questionnaire } from './screens/Questionnaire'
import { Stats } from './screens/Stats'
import { Train } from './screens/Train'
import { Welcome } from './screens/Welcome'
import { useNutrition } from './state/useNutrition'

type Mode = 'welcome' | 'questionnaire' | 'app'

function tabFromHash(): TabId {
  const h = location.hash.replace('#', '') as TabId
  return TABS.some((t) => t.id === h) ? h : 'home'
}

export default function App() {
  const [mode, setMode] = useState<Mode | null>(null)
  const [tab, setTab] = useState<TabId>(tabFromHash)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [draft, setDraft] = useState<{ p: Profile; step: number }>({ p: emptyProfile(), step: 0 })
  const [swaps, setSwaps] = useState<Record<string, string>>({})
  const nutrition = useNutrition(profile)
  const plan = useMemo(() => (profile ? planFromProfileTraining(profile, swaps) : null), [profile, swaps])
  const swap = (key: string, id: string) => {
    const next = { ...swaps, [key]: id }
    setSwaps(next)
    setSetting('swaps', next)
  }

  useEffect(() => {
    (async () => {
      const prof = await getSetting<Profile | null>('profile', null)
      const welcomed = await getSetting('welcomed', false)
      const d = await getSetting<Profile | null>('profileDraft', null)
      const step = await getSetting('qStep', 0)
      setProfile(prof)
      setSwaps(await getSetting<Record<string, string>>('swaps', {}))
      if (d) setDraft({ p: { ...emptyProfile(), ...d }, step })
      setMode(prof || welcomed ? 'app' : 'welcome')
    })()
    const onHash = () => setTab(tabFromHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const go = (t: TabId) => { location.hash = t; setTab(t); scrollTo({ top: 0 }) }

  const startQuestionnaire = (fromStart = false) => {
    if (fromStart) setDraft({ p: profile ?? draft.p, step: 0 })
    setMode('questionnaire')
  }

  const finish = async (p: Profile) => {
    await setSetting('profile', p)
    await setSetting('welcomed', true)
    await setSetting('qStep', 0)
    if (!(await getSetting<number | null>('planStart', null))) await setSetting('planStart', Date.now())
    setProfile(p)
    setDraft({ p, step: 0 })
    setMode('app')
    go('home')
  }

  if (mode === null) return <div className="app-bg" />

  return (
    <>
      <div className="app-bg" />
      {mode === 'welcome' && (
        <Welcome onStart={() => startQuestionnaire()}
          onHavePlan={async () => { await setSetting('welcomed', true); setMode('app'); go('profiel') }} />
      )}
      {mode === 'questionnaire' && (
        <Questionnaire initial={draft.p} startStep={draft.step} onDone={finish}
          onExit={() => setMode(profile ? 'app' : 'welcome')} />
      )}
      {mode === 'app' && (
        <>
          <main key={tab}>
            {tab === 'home' && <Home profile={profile} plan={plan} nutrition={nutrition} onTrain={() => go('train')} onPlan={() => go('plan')} onProfile={() => go('profiel')} onQuestionnaire={() => startQuestionnaire()} />}
            {tab === 'plan' && <Plan profile={profile} plan={plan} onSwap={swap} />}
            {tab === 'eten' && <Eten profile={profile} nutrition={nutrition} onProfile={(p) => { setProfile(p); setSetting('profile', p) }} />}
            {tab === 'train' && <Train profile={profile} plan={plan} onSwap={swap} />}
            {tab === 'stats' && <Stats profile={profile} plan={plan} outPlan={nutrition.outPlan} onProfile={(p) => { setProfile(p); setSetting('profile', p) }} />}
            {tab === 'profiel' && <Profiel profile={profile} onRedo={() => startQuestionnaire(true)}
              onChange={(p) => { setProfile(p); setSetting('profile', p) }}
              onReset={async () => { await setSetting('welcomed', false); setMode('welcome') }} />}
          </main>
          <TabBar active={tab} onChange={go} />
        </>
      )}
    </>
  )
}
