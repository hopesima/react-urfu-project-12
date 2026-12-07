import { useSyncExternalStore } from 'react'

const tokenKey = 'token'
const listeners = new Set()

const notify = () => listeners.forEach((listener) => listener())

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getToken = () => localStorage.getItem(tokenKey)

export const useAuthToken = () => useSyncExternalStore(subscribe, getToken, () => null)

export const saveAuthToken = (token) => {
  localStorage.setItem(tokenKey, token)
  notify()
}

export const getAuthUsername = () => localStorage.getItem('username') || 'Вы'

export const saveAuthUsername = (username) => {
  localStorage.setItem('username', username)
}

export const clearAuth = () => {
  localStorage.removeItem('username')
  localStorage.removeItem(tokenKey)
  notify()
}

window.addEventListener('storage', (event) => {
  if (event.key === tokenKey || event.key === null) notify()
})
