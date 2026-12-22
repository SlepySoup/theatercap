import Icon from './icons.jsx'
import { isAndroid, isIOS, isIOSHomeScreen } from './platform.js'

const CARDS = [
  { id: 'captions', name: 'Start captions', about: 'Turns the speech your phone hears into live captions.' },
  { id: 'settings', name: 'Settings', about: 'Text size, color and dimming.' },
]

export function Heading({ eyebrow, title }) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="title">{title}</h1>
    </div>
  )
}

const RUNNING = {
  name: 'Back to captions',
  about: 'The microphone stays on while you are here. Close the app to turn it off.',
}

export default function Menu({ onSelect, wide, started }) {
  return (
    <main className="page">
      <div className="flex items-start justify-between gap-3">
        <Heading eyebrow="Live theater captions" title="TheaterCap" />
        <p className="eyebrow shrink-0">Version {__VERSION__}</p>
      </div>
      {isIOSHomeScreen && <SafariNotice />}

      <div className={`grid flex-1 auto-rows-fr gap-3 lg:gap-4 ${wide ? 'grid-cols-2' : ''}`}>
        {CARDS.map((card) => (started && card.id === 'captions' ? { ...card, ...RUNNING } : card)).map(({ id, name, about }) => (
          <button key={id} className="glass mode-card" onClick={() => onSelect(id)}>
            <Icon name={id} size={34} />
            <span>
              <span className="block text-2xl leading-tight tracking-tight text-bright">{name}</span>
              <span className="mt-1.5 block text-[0.95rem] leading-snug text-soft">{about}</span>
            </span>
          </button>
        ))}
      </div>

      <section className="text-[0.95rem] leading-relaxed text-soft">
        <h2 className="mb-1 text-bright">Before the film</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {isAndroid
              ? 'Turn media volume to zero. Android can chime each time listening restarts.'
              : 'Switch your phone to silent.'}
          </li>
          {isIOS && (
            <li>
              Close TheaterCap fully, then open it fresh right before the film. Keep it on screen: locking the phone or
              switching apps can stop captions.
            </li>
          )}
          <li>Captions need an internet connection. Your browser may send microphone audio to its speech service.</li>
        </ul>
      </section>
    </main>
  )
}

function SafariNotice() {
  return (
    <p className="glass px-4 py-3 text-base text-soft">
      If no captions appear, open the address below in Safari. iPhones often block speech recognition in Home Screen
      apps. You can also delete this icon and add it again with “Open as Web App” turned off.
      <span className="mt-1 block break-all select-text text-(--cap)">{location.origin + location.pathname}</span>
    </p>
  )
}
