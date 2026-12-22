import { useEffect, useState } from 'react'
import LiveView from './LiveView.jsx'
import Menu from './Menu.jsx'
import Rail from './Rail.jsx'
import Settings from './Settings.jsx'
import { useSettings } from './useSettings.js'
import { useWakeLock } from './useWakeLock.js'

const landscapeQuery = matchMedia('(orientation: landscape)')

function useLandscapeScreen() {
  const [landscape, setLandscape] = useState(landscapeQuery.matches)
  useEffect(() => {
    const update = () => setLandscape(landscapeQuery.matches)
    landscapeQuery.addEventListener('change', update)
    return () => landscapeQuery.removeEventListener('change', update)
  }, [])
  return landscape
}

export default function App() {
  const [settings, change] = useSettings()
  const [live, setLive] = useState(false)
  const [started, setStarted] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const landscapeScreen = useLandscapeScreen()
  const awake = useWakeLock(settings.keepAwake && started, settings.backupAwake)

  // With the phone's rotation lock on, the page itself is turned a quarter instead.
  const sideways = settings.sideways && !landscapeScreen
  const wide = landscapeScreen || sideways

  function select(id) {
    setSettingsOpen(id === 'settings')
    if (id !== 'settings') setLive(id === 'captions')
    if (id === 'captions') setStarted(true)
  }

  return (
    <>
      <div
        className={`app ${sideways ? 'app-sideways' : ''} ${wide ? 'app-wide' : ''} ${live ? 'app-live' : ''}`}
        style={{ '--cap': settings.color }}
      >
        <Rail active={settingsOpen ? 'settings' : live ? 'captions' : 'home'} onSelect={select} wide={wide} />
        <div className="relative min-h-0 min-w-0 flex-1">
          {/* Stays running behind the menu: an iPhone often hears nothing if listening stops and starts again. */}
          {started && (
            <div className="h-full" hidden={!live}>
              <LiveView settings={settings} />
            </div>
          )}
          {!live && !settingsOpen && <Menu onSelect={select} wide={wide} started={started} />}
          {settingsOpen && (
            <Settings
              settings={settings}
              change={change}
              awake={started ? awake : 'idle'}
              onClose={() => setSettingsOpen(false)}
            />
          )}
        </div>
      </div>
      <div className="veil" style={{ opacity: settings.dim / 100 }} aria-hidden="true" />
    </>
  )
}
