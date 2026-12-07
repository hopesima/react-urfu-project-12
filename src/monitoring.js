import * as Sentry from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN?.trim()

export const initMonitoring = () => {
  if (dsn) {
    Sentry.init({
      dsn,
      environment: import.meta.env.MODE,
    })
  }
}

export const reportError = (error) => {
  if (dsn) Sentry.captureException(error)
}
