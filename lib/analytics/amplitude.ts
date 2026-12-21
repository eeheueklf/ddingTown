type AmplitudeSdk = typeof import('@amplitude/analytics-browser')

const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY
let sdk: Promise<AmplitudeSdk> | null = null

function withSdk(fn: (amplitude: AmplitudeSdk) => void) {
  if (typeof window === 'undefined' || !apiKey) return
  sdk ??= new Promise<void>((resolve) => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => resolve(), { timeout: 3000 })
    else setTimeout(resolve, 1000)
  }).then(() => import('@amplitude/analytics-browser'))
  sdk.then(fn).catch(() => {})
}

export function init() {
  withSdk((amplitude) => amplitude.init(apiKey!, {
    autocapture: {
      sessions: true,
      pageViews: { trackHistoryChanges: 'pathOnly' },
      attribution: false,
      fileDownloads: false,
      formInteractions: false,
    },
  }))
}

export function trackEvent(name: string, properties?: Record<string, unknown>) {
  withSdk((amplitude) => amplitude.track(name, properties))
}

export function identifyUser(userId: string, properties?: Record<string, unknown>) {
  withSdk((amplitude) => {
    amplitude.setUserId(userId)
    if (properties) {
      const identify = new amplitude.Identify()
      for (const [key, value] of Object.entries(properties)) {
        if (value !== null && value !== undefined) {
          identify.set(key, value as string | number | boolean)
        }
      }
      amplitude.identify(identify)
    }
  })
}

export function resetUser() {
  withSdk((amplitude) => amplitude.reset())
}
