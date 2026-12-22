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

// A quiet scene looks the same as a frozen recognizer, so a long silence also counts; restarting then is harmless.
export const isStalled = (silentMs, stopping) => silentMs > (stopping ? 2500 : 10000)
