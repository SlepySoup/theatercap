import { useEffect, useRef, useState } from 'react'
import { appendLines, readResults, stallLimit, tail, wasReset } from './captions.js'
import { isAndroid, isIOS } from './platform.js'

const FATAL = {
  'not-allowed': 'mic-blocked',
  'service-not-allowed': 'service-blocked',
  'audio-capture': 'no-mic',
  'language-not-supported': 'language',
}

// Lasts as long as the page, because iOS 27's deafness after a first session does too.
let everHeard = false

// Changing `attempt` restarts recognition from scratch (the Reconnect button).
export function useSpeech(attempt) {
  const [status, setStatus] = useState('starting')
  const [lines, setLines] = useState([])
  const [interim, setInterim] = useState('')
  const [heard, setHeard] = useState(false)
  const saved = useRef([])
  const session = useRef(0)

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setStatus('unsupported')
      return
    }

    let rec = null
    let restartTimer
    let quickEnds = 0
    let startedAt = 0
    let stopped = false
    let started = false
    let hearing = false
    let deafRuns = 0
    let skip = 0
    let gaveUp = false
    let blocks = 0
    let lastSign = 0
    let current = { finals: [], interim: '' }

    // Keeps whatever was on screen, including words the browser never marked as final.
    function commit() {
      const texts = current.interim ? [...current.finals, current.interim] : current.finals
      saved.current = appendLines(saved.current, texts, session.current)
      current = { finals: [], interim: '' }
      setLines(saved.current)
      setInterim('')
    }

    function start() {
      clearTimeout(restartTimer)
      if (stopped || document.hidden) return
      session.current += 1
      startedAt = lastSign = Date.now()
      hearing = false
      skip = 0
      gaveUp = false
      const own = new Recognition()
      rec = own
      own.continuous = true
      own.interimResults = true
      own.maxAlternatives = 1
      own.lang = navigator.language || 'en-US'

      own.onstart = () => {
        if (rec !== own) return
        startedAt = lastSign = Date.now()
        started = true
        setStatus(deafRuns ? 'deaf' : 'listening')
      }
      own.onresult = (event) => {
        if (rec !== own) return
        lastSign = Date.now()
        started = hearing = everHeard = true
        blocks = deafRuns = 0
        const next = readResults(event.results, isAndroid)
        next.finals = next.finals.slice(skip)
        // iOS can drop a sentence and begin the next without ever marking it final, so keep the old one.
        if (isIOS && next.finals.length === current.finals.length && wasReset(current.interim, next.interim)) {
          skip += current.finals.length
          commit()
          session.current += 1
          next.finals = []
        }
        next.interim = tail(next.interim)
        current = next
        setLines(appendLines(saved.current, current.finals, session.current))
        setInterim(current.interim)
        setHeard(true)
        setStatus('listening')
      }
      own.onerror = (event) => {
        if (rec !== own) return
        if (FATAL[event.error]) {
          // Once captions have worked, a refusal is usually a passing hiccup (a call, Siri), so keep trying.
          // Permission refusals stop after a few tries, because each one can pop up a prompt.
          gaveUp = !everHeard || (event.error !== 'audio-capture' && ++blocks > 5)
          setStatus(FATAL[event.error])
        } else if (event.error === 'network') {
          setStatus('offline')
        }
      }
      own.onend = () => {
        if (rec !== own) return
        commit()
        rec = null
        if (gaveUp || stopped) return
        quickEnds = Date.now() - startedAt < 1000 ? quickEnds + 1 : 0
        if (quickEnds > 1) setStatus((s) => (s === 'offline' ? s : 'reconnecting'))
        restart(Math.min(200 * 2 ** quickEnds, 5000))
      }

      try {
        own.start()
      } catch {
        rec = null
        setStatus('reconnecting')
        restartTimer = setTimeout(start, 1000)
      }
    }

    // iOS 27 often hears nothing after a restart (webkit.org/b/321436). A longer wait sometimes helps.
    function restart(delay) {
      if (isIOS && !hearing && everHeard && Date.now() - startedAt > 5000) deafRuns += 1
      restartTimer = setTimeout(start, deafRuns ? Math.max(delay, 4000) : delay)
    }

    function halt() {
      clearTimeout(restartTimer)
      const old = rec
      rec = null
      commit()
      old?.abort()
    }

    function onVisibility() {
      if (document.hidden) halt()
      else if (!rec) start()
    }

    // Phones can stop recognizing without sending an error or end event, so replace a silent session.
    // Waits for the first start, because the permission prompt may still be open.
    const watchdog = setInterval(() => {
      if (!rec || !started || gaveUp || Date.now() - lastSign < stallLimit(isIOS, hearing || !everHeard)) return
      halt()
      restart(300)
    }, 1000)

    setStatus('starting')
    start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stopped = true
      clearInterval(watchdog)
      document.removeEventListener('visibilitychange', onVisibility)
      halt()
    }
  }, [attempt])

  return { status, lines, interim, heard }
}
