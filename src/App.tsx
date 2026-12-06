import { useEffect, useState } from 'react'
import { TabBar, TABS, type TabId } from './components/TabBar'
import { getSetting, setSetting } from './db'
import { Home } from './screens/Home'
import { Plan } from './screens/Plan'
import { Profiel } from './screens/Profiel'
import { Stats } from './screens/Stats'
import { Train } from './screens/Train'
import { Welcome } from './screens/Welcome'

function tabFromHash(): TabId {
  const h = location.hash.replace('#', '') as TabId
  return TABS.some((t) => t.id === h) ? h : 'home'
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [welcomed, setWelcomed] = useState(false)
  const [tab, setTab] = useState<TabId>(tabFromHash)

  useEffect(() => {
    getSetting('welcomed', false).then((v) => { setWelcomed(v); setReady(true) })
    const onHash = () => setTab(tabFromHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const go = (t: TabId) => { location.hash = t; setTab(t); scrollTo({ top: 0 }) }

  const enter = async (t: TabId) => { await setSetting('welcomed', true); setWelcomed(true); go(t) }

  if (!ready) return <div className="app-bg" />

  return (
    <>
      <div className="app-bg" />
      {!welcomed ? (
        // 'Start' gaat in stap 2 naar de vragenlijst
        <Welcome onStart={() => enter('home')} onHavePlan={() => enter('profiel')} />
      ) : (
        <>
          <main key={tab}>
            {tab === 'home' && <Home onTrain={() => go('train')} />}
            {tab === 'plan' && <Plan />}
            {tab === 'train' && <Train />}
            {tab === 'stats' && <Stats />}
            {tab === 'profiel' && <Profiel onReset={async () => { await setSetting('welcomed', false); setWelcomed(false) }} />}
          </main>
          <TabBar active={tab} onChange={go} />
        </>
      )}
    </>
  )
}
