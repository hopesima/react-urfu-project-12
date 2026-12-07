import { createContext, createElement, useContext, useEffect } from 'react'
import { createStore, useStore } from 'zustand'

const AuthContext = createContext(null)

export const createAuthStore = () => createStore((set) => ({
  token: localStorage.getItem('token'),
  username: localStorage.getItem('username'),
  saveAuth: ({ token, username }) => {
    localStorage.setItem('username', username)
    localStorage.setItem('token', token)
    set({ token, username })
  },
  clearAuth: () => {
    localStorage.removeItem('username')
    localStorage.removeItem('token')
    set({ token: null, username: null })
  },
}))

export function AuthProvider({ store, children }) {
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === 'token' || event.key === 'username' || event.key === null) {
        store.setState({
          token: localStorage.getItem('token'),
          username: localStorage.getItem('username'),
        })
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [store])

  return createElement(AuthContext.Provider, { value: store }, children)
}

export const useAuthStore = (selector) => {
  const store = useContext(AuthContext)
  if (!store) throw new Error('AuthProvider is missing')
  return useStore(store, selector)
}

export const useAuthToken = () => useAuthStore((state) => state.token)
