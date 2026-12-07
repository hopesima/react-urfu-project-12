import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNotifications } from './notifications.js'

function NetworkNotifications() {
  const { t } = useTranslation()
  const notifications = useNotifications()
  const offlineNotified = useRef(false)

  useEffect(() => {
    const handleOffline = () => {
      if (offlineNotified.current) return
      offlineNotified.current = true
      notifications.show({
        id: 'network-offline',
        color: 'red',
        message: t('notifications.offline'),
        autoClose: false,
      })
    }
    const handleOnline = () => {
      if (!offlineNotified.current) return
      offlineNotified.current = false
      notifications.hide('network-offline')
      notifications.show({ color: 'green', message: t('notifications.online') })
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    if (!navigator.onLine) handleOffline()

    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [t, notifications])

  return null
}

export default NetworkNotifications
