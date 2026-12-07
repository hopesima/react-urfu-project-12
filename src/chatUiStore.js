import { createContext, useContext } from 'react'
import { createStore, useStore } from 'zustand'

const ChatUiContext = createContext(null)

export const createChatUiStore = () => createStore((set) => ({
  activeChannelId: null,
  setActiveChannelId: (activeChannelId) => set({ activeChannelId }),
  openModal: null,
  setOpenModal: (openModal) => set({ openModal }),
  reset: () => set({ activeChannelId: null, openModal: null }),
}))

export const ChatUiProvider = ChatUiContext.Provider

export const useChatUiStoreApi = () => {
  const store = useContext(ChatUiContext)
  if (!store) throw new Error('ChatUiProvider is missing')
  return store
}

export const useChatUiStore = (selector) => useStore(useChatUiStoreApi(), selector)
