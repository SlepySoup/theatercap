import { useEffect, useRef, useState } from 'react'
import { appendLines, isStalled, readResults } from './captions.js'
import { isAndroid, isIOS } from './platform.js'

const FATAL = {
  'not-allowed': 'mic-blocked',
  'service-not-allowed': 'service-blocked',
  'audio-capture': 'no-mic',
  'language-not-supported': 'language',
}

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
    let pauseTimer
    let quickEnds = 0
    let stopped = false
    let started = false
    let stopping = false
    let gaveUp = false
    let blocks = 0
    let everHeard = false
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
      let startedAt = Date.now()
      lastSign = startedAt
      stopping = false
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
        setStatus('listening')
      }
      own.onresult = (event) => {
        if (rec !== own) return
        lastSign = Date.now()
        started = everHeard = true
        blocks = 0
        current = readResults(event.results, isAndroid)
        setLines(appendLines(saved.current, current.finals, session.current))
        setInterim(current.interim)
        setHeard(true)
        setStatus('listening')
        // iOS can hold one ever-growing interim result; stopping at a pause makes it finish the sentence.
        clearTimeout(pauseTimer)
        if (isIOS && current.interim) {
          pauseTimer = setTimeout(() => {
            stopping = true
            lastSign = Date.now()
            own.stop()
          }, 1500)
        }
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
        clearTimeout(pauseTimer)
        commit()
        rec = null
        if (gaveUp || stopped) return
        quickEnds = Date.now() - startedAt < 1000 ? quickEnds + 1 : 0
        if (quickEnds > 1) setStatus((s) => (s === 'offline' ? s : 'reconnecting'))
        restartTimer = setTimeout(start, Math.min(200 * 2 ** quickEnds, 5000))
      }

      try {
        own.start()
      } catch {
        rec = null
        setStatus('reconnecting')
        restartTimer = setTimeout(start, 1000)
      }
    }

    function halt() {
      clearTimeout(restartTimer)
      clearTimeout(pauseTimer)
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
      if (!rec || !started || gaveUp || !isStalled(Date.now() - lastSign, stopping)) return
      halt()
      restartTimer = setTimeout(start, 300)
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
