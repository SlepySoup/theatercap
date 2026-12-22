import { useEffect, useState } from 'react'

export const COLORS = [
  { name: 'Dimmed amber', value: '#E5A93B' },
  { name: 'Soft red', value: '#D9534F' },
  { name: 'Muted white', value: '#B0B0B0' },
]

const KEY = 'theatercap-settings'
const DEFAULTS = {
  color: COLORS[0].value,
  fontSize: 32,
  lines: 3,
  dim: 0,
  sideways: false,
  keepAwake: true,
  backupAwake: false,
}

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return DEFAULTS
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      // Private browsing can refuse storage; settings then last until the app closes.
    }
  }, [settings])
  const change = (patch) => setSettings((s) => ({ ...s, ...patch }))
  return [settings, change]
}
