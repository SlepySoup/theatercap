import { useEffect, useState } from 'react'

// Returns 'on', 'backup', 'off' or 'failed'.
export function useWakeLock(enabled, useBackup) {
  const [state, setState] = useState('off')

  useEffect(() => {
    if (!enabled) {
      setState('off')
      return
    }
    let stopped = false
    let lock = null

    async function request() {
      if (document.hidden || stopped) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (stopped) {
          next.release()
          return
        }
        lock = next
        setState('on')
        next.addEventListener('release', () => {
          if (!stopped && lock === next) setState('failed')
        })
      } catch {
        if (!stopped) setState('failed')
      }
    }

    if (useBackup) {
      const stop = playHiddenVideo((ok) => !stopped && setState(ok ? 'backup' : 'failed'))
      return () => {
        stopped = true
        stop()
      }
    }

    request()
    // The system drops the lock whenever the app is hidden, so take it again on return.
    document.addEventListener('visibilitychange', request)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', request)
      lock?.release()
    }
  }, [enabled, useBackup])

  return state
}

// Older phones without Wake Lock usually stay awake while a video plays, so play a silent black one.
function playHiddenVideo(report) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2
  const ctx = canvas.getContext('2d')
  ctx.fillRect(0, 0, 2, 2)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0.01;pointer-events:none'
  document.body.append(video)
  const timer = setInterval(() => ctx.fillRect(0, 0, 2, 2), 500)
  const play = () => {
    if (!document.hidden) video.play().then(() => report(true), () => report(false))
  }
  try {
    video.srcObject = canvas.captureStream(2)
    play()
  } catch {
    report(false)
  }
  document.addEventListener('visibilitychange', play)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', play)
    video.remove()
  }
}
