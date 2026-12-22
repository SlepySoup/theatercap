import { useState } from 'react'
import { isIOS, isIOSHomeScreen } from './platform.js'
import { useSpeech } from './useSpeech.js'

const STATUS_TEXT = {
  starting: 'Starting microphone…',
  listening: 'Listening',
  deaf: 'iPhone may have stopped hearing. If people are talking, close TheaterCap fully and open it again.',
  reconnecting: 'Reconnecting…',
  offline: 'No connection to the speech service. Retrying…',
  'mic-blocked': `Microphone is blocked. Allow it for this site in ${isIOS ? 'Settings > Apps > Safari > Microphone' : 'the browser’s site settings'}, then tap Reconnect.`,
  'service-blocked': isIOSHomeScreen
    ? 'iPhone blocked speech recognition in the Home Screen app. Open TheaterCap in Safari instead.'
    : isIOS
      ? 'Speech recognition is off. Turn on Settings > General > Keyboard > Enable Dictation, then tap Reconnect.'
      : 'This browser blocked its speech service. Try Chrome, then tap Reconnect.',
  'no-mic': 'The microphone is missing or in use by another app. Close that app, then tap Reconnect.',
  language: 'Speech recognition does not support this phone’s language.',
  unsupported: `This browser has no speech recognition. Open TheaterCap in ${isIOS ? 'Safari' : 'Chrome'}.`,
}

const CALM = ['starting', 'listening']

export default function LiveView({ settings }) {
  const [attempt, setAttempt] = useState(0)
  const { status, lines, interim, heard } = useSpeech(attempt)
  // Restarting a working iPhone session can leave it deaf, so there the button only appears when something is wrong.
  const hideReconnect = isIOS && CALM.includes(status)

  return (
    <main className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-3 px-4 py-1.5">
        <div>
          <h1 className="eyebrow">Live captions</h1>
          <p className={`text-sm ${CALM.includes(status) ? 'text-soft' : 'text-(--cap)'}`}>{STATUS_TEXT[status]}</p>
        </div>
        <button className={`btn shrink-0 ${hideReconnect ? 'invisible' : ''}`} onClick={() => setAttempt((n) => n + 1)}>
          Reconnect
        </button>
      </header>

      <section className="flex min-h-0 flex-1 flex-col justify-center px-5 pb-4">
        {isIOSHomeScreen && !heard && (
          <p className="mb-3 text-base text-soft">
            Nothing appearing? iPhones often block captions in Home Screen apps. Open TheaterCap in Safari.
          </p>
        )}
        {/* aria-live stays off: a screen reader must never speak aloud in the theater. */}
        <div className="caption-strip" style={{ fontSize: settings.fontSize, '--lines': settings.lines }} aria-live="off">
          {lines.map((line) => (
            <p key={line.id}>{line.text}</p>
          ))}
          {interim && <p className="opacity-75">{interim}</p>}
          {!lines.length && !interim && <p className="opacity-75">Captions appear here.</p>}
        </div>
      </section>
    </main>
  )
}
