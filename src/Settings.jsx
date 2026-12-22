import { Heading } from './Menu.jsx'
import { COLORS } from './useSettings.js'

const AWAKE_TEXT = {
  idle: 'Starts when captions start.',
  on: 'On. The screen will not sleep.',
  backup: 'Backup is playing. Check that your screen stays on before the film.',
  off: 'Off. The screen may sleep.',
  failed: 'Not working on this phone. Try the backup below, or set Auto-Lock to Never in the phone’s settings.',
}

export default function Settings({ settings, change, awake, onClose }) {
  const { color, fontSize, lines, dim, sideways, keepAwake, backupAwake } = settings
  return (
    <section className="page settings" aria-label="Settings">
      <header className="flex items-start justify-between">
        <Heading eyebrow="Make it yours" title="Settings" />
        <button className="btn" onClick={onClose}>
          Done
        </button>
      </header>

      <div className="glass panel">
        <p className="overflow-hidden font-semibold text-(--cap)" style={{ fontSize, lineHeight: 1.3 }}>
          Sample <span className="opacity-75">caption</span>
        </p>

        <Slider label="Caption size" min={20} max={72} step={2} value={fontSize} unit="px" onChange={(v) => change({ fontSize: v })} />
        <Slider label="Extra dimming" min={0} max={80} step={5} value={dim} unit="%" onChange={(v) => change({ dim: v })} />
      </div>

      <div className="glass panel">
        <Choice label="Caption color">
          {COLORS.map(({ name, value }) => (
            <button key={value} className="btn flex-1 px-2" style={{ color: value }} aria-pressed={color === value} onClick={() => change({ color: value })}>
              {name}
            </button>
          ))}
        </Choice>
        <Choice label="Caption lines">
          {[2, 3, 4].map((n) => (
            <button key={n} className="btn flex-1" aria-pressed={lines === n} onClick={() => change({ lines: n })}>
              {n}
            </button>
          ))}
        </Choice>
      </div>

      <div className="glass panel">
        <Switch
          label="Landscape / Cupholder Mode"
          note="Turns the screen sideways, even with rotation lock on."
          on={sideways}
          onChange={(v) => change({ sideways: v })}
        />
        <Switch label="Keep screen awake" note={AWAKE_TEXT[awake]} on={keepAwake} onChange={(v) => change({ keepAwake: v })} />
        {keepAwake && (
          <Switch
            label="Backup keep-awake"
            note="For older phones. Plays a silent, invisible video."
            on={backupAwake}
            onChange={(v) => change({ backupAwake: v })}
          />
        )}
      </div>
    </section>
  )
}

function Slider({ label, unit, value, onChange, ...range }) {
  return (
    <label className="block text-base text-soft">
      <span className="flex justify-between">
        <span>{label}</span>
        <span className="tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input type="range" value={value} onChange={(e) => onChange(Number(e.target.value))} {...range} />
    </label>
  )
}

function Choice({ label, children }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-base text-soft">{label}</p>
      <div className="flex gap-2">{children}</div>
    </div>
  )
}

function Switch({ label, note, on, onChange }) {
  return (
    <button className="flex min-h-12 w-full items-center justify-between gap-4 text-left" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>
        <span className="block text-base text-soft">{label}</span>
        <span className="block text-sm text-soft opacity-80">{note}</span>
      </span>
      <span className="switch-track" aria-hidden="true" />
    </button>
  )
}
