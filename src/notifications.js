import { create } from 'zustand'

const useNotificationStore = create((set) => ({
  items: [],
  show: (item) => set((state) => ({
    items: [...state.items.filter(({ id }) => id !== item.id), item],
  })),
  hide: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
}))

const timers = new Map()
let nextId = 0

export const notifications = {
  show: ({ id, color, message, autoClose = 5000 }) => {
    const notificationId = id ?? `notification-${++nextId}`
    if (timers.has(notificationId)) clearTimeout(timers.get(notificationId))
    useNotificationStore.getState().show({ id: notificationId, color, message })
    if (autoClose !== false) {
      timers.set(notificationId, setTimeout(() => notifications.hide(notificationId), autoClose))
    }
    return notificationId
  },
  hide: (id) => {
    if (timers.has(id)) clearTimeout(timers.get(id))
    timers.delete(id)
    useNotificationStore.getState().hide(id)
  },
}

export default useNotificationStore
