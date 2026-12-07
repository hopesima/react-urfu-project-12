import { StrictMode } from 'react'
import { MantineProvider } from '@mantine/core'
import { BrowserRouter } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import App from './App.jsx'
import i18n from './i18n.js'
import NetworkNotifications from './NetworkNotifications.jsx'
import Notifications from './Notifications.jsx'

const queryClient = new QueryClient()

export default async function init(socket) {
  document.title = i18n.t('common.brand')

  return (
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <MantineProvider>
          <Notifications position="top-right" />
          <NetworkNotifications />
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <App socket={socket} />
            </BrowserRouter>
          </QueryClientProvider>
        </MantineProvider>
      </I18nextProvider>
    </StrictMode>
  )
}
