import { createContext, useContext } from 'react'
import { createStore, useStore } from 'zustand'

const NotificationContext = createContext(null)

export const createNotifications = () => {
  const store = createStore(() => ({ items: [] }))
  const timers = new Map()
  let nextId = 0

  const hide = (id) => {
    if (timers.has(id)) clearTimeout(timers.get(id))
    timers.delete(id)
    store.setState((state) => ({ items: state.items.filter((item) => item.id !== id) }))
  }

  const show = ({ id, color, message, autoClose = 5000 }) => {
    const notificationId = id ?? `notification-${++nextId}`
    if (timers.has(notificationId)) clearTimeout(timers.get(notificationId))
    store.setState((state) => ({
      items: [...state.items.filter((item) => item.id !== notificationId), { id: notificationId, color, message }],
    }))
    if (autoClose !== false) timers.set(notificationId, setTimeout(() => hide(notificationId), autoClose))
    return notificationId
  }

  return { store, show, hide }
}

export const NotificationProvider = NotificationContext.Provider

export const useNotifications = () => {
  const notifications = useContext(NotificationContext)
  if (!notifications) throw new Error('NotificationProvider is missing')
  return notifications
}

export const useNotificationItems = () => {
  const { store } = useNotifications()
  return useStore(store, (state) => state.items)
}
