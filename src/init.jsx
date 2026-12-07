import { reportError } from './monitoring.js'
import { StrictMode } from 'react'
import { MantineProvider } from '@mantine/core'
import { BrowserRouter } from 'react-router'
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import { ErrorBoundary } from '@sentry/react'
import App from './App.jsx'
import AppErrorFallback from './AppErrorFallback.jsx'
import i18n from './i18n.js'
import NetworkNotifications from './NetworkNotifications.jsx'
import Notifications from './Notifications.jsx'

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: reportError }),
  mutationCache: new MutationCache({ onError: reportError }),
})

export default async function init(socket) {
  document.title = i18n.t('common.brand')

  return (
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <MantineProvider>
          <Notifications position="top-right" />
          <NetworkNotifications />
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary fallback={<AppErrorFallback />}>
              <BrowserRouter>
                <App socket={socket} />
              </BrowserRouter>
            </ErrorBoundary>
          </QueryClientProvider>
        </MantineProvider>
      </I18nextProvider>
    </StrictMode>
  )
}
