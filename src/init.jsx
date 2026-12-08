import { initMonitoring, reportError } from './monitoring.js'
import '@mantine/core/styles.css'
import { MantineProvider } from '@mantine/core'
import { BrowserRouter } from 'react-router'
import { io } from 'socket.io-client'
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import { ErrorBoundary } from '@sentry/react'
import AppErrorFallback from './AppErrorFallback.jsx'
import { AuthProvider, createAuthStore } from './auth.js'
import { ChatUiProvider, createChatUiStore } from './chatUiStore.js'
import { createI18n } from './i18n.js'
import NetworkNotifications from './NetworkNotifications.jsx'
import Notifications from './Notifications.jsx'
import { createNotifications, NotificationProvider } from './notifications.js'
import ManagedApp from './ManagedApp.jsx'

export default async function init(socket) {
  initMonitoring()
  const chatSocket = socket ?? io({ autoConnect: false })
  const i18n = createI18n()
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: reportError }),
    mutationCache: new MutationCache({ onError: reportError }),
  })
  const authStore = createAuthStore()
  const chatUiStore = createChatUiStore()
  const notifications = createNotifications()
  document.title = i18n.t('common.brand')

  return (
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <NotificationProvider value={notifications}>
          <Notifications />
          <NetworkNotifications />
          <QueryClientProvider client={queryClient}>
            <AuthProvider store={authStore}>
              <ChatUiProvider value={chatUiStore}>
                <ErrorBoundary fallback={<AppErrorFallback />}>
                  <BrowserRouter>
                    <ManagedApp socket={chatSocket} owned={!socket} />
                  </BrowserRouter>
                </ErrorBoundary>
              </ChatUiProvider>
            </AuthProvider>
          </QueryClientProvider>
        </NotificationProvider>
      </MantineProvider>
    </I18nextProvider>
  )
}
