const ua = navigator.userAgent

export const isAndroid = /Android/i.test(ua)
// iPads report themselves as Macs, but Macs have no touch screen.
export const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
export const isInstalled = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches
export const isIOSHomeScreen = isIOS && isInstalled
