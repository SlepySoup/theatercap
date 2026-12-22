export const MAX_LINES = 8

const plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').trim()

// Turns one recognition session's results into finished sentences plus the words still in progress.
// Chrome on Android re-sends a growing phrase as several "final" results
// ("where", "where are", "where are you"), so there each longer copy replaces the shorter one.
export function readResults(results, isAndroid) {
  const finals = []
  let interim = ''
  for (const result of Array.from(results)) {
    const text = (result[0]?.transcript ?? '').trim()
    if (!text) continue
    if (!result.isFinal) {
      interim += (interim ? ' ' : '') + text
      continue
    }
    const last = finals.at(-1)
    if (isAndroid && last && (plain(text) + ' ').startsWith(plain(last) + ' ')) finals[finals.length - 1] = text
    else finals.push(text)
  }
  return { finals, interim }
}

export function appendLines(lines, texts, sessionId) {
  return [...lines, ...texts.map((text, i) => ({ id: `${sessionId}-${i}`, text }))].slice(-MAX_LINES)
}

const words = (s) => plain(s).split(/\s+/).filter(Boolean)

// True when the words in progress vanished and a different sentence took their place.
// Corrections reuse most of the same words; a new sentence is shorter at first, or shares none of them.
export function wasReset(before, after) {
  const old = words(before)
  const now = words(after)
  if (!now.length) return old.length > 1
  const kept = now.filter((word) => old.includes(word)).length
  return (now.length < old.length && kept < now.length / 2) || (old.length > 3 && kept === 0)
}

// iOS can grow one unfinished sentence for an hour. Dropping old words in big steps keeps the lines from jumping.
export function tail(text) {
  const cut = (Math.floor(text.length / 400) - 1) * 400
  return cut > 0 ? text.slice(text.indexOf(' ', cut) + 1) : text
}

// How long silence may last before the session counts as frozen. A quiet scene looks the same, and on iOS
// a restart can leave the phone deaf, so a session that has been working there gets much longer.
export const stallLimit = (isIOS, working) => (isIOS && working ? 60000 : 10000)
