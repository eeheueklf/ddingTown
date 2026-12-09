import * as amplitude from '@amplitude/analytics-browser'

export function init() {
  if (typeof window === 'undefined') return
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY
  if (!apiKey) return
  amplitude.init(apiKey, {
    autocapture: {
      sessions: true,
      pageViews: { trackHistoryChanges: 'pathOnly' },
      attribution: false,
      fileDownloads: false,
      formInteractions: false,
    },
  })
}

export function trackEvent(name: string, properties?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  amplitude.track(name, properties)
}

export function identifyUser(userId: string, properties?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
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
}

export function resetUser() {
  if (typeof window === 'undefined') return
  amplitude.reset()
}
