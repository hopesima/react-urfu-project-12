import { create } from 'zustand'

export const useChatUiStore = create((set) => ({
  activeChannelId: null,
  setActiveChannelId: (activeChannelId) => set({ activeChannelId }),
  openModal: null,
  setOpenModal: (openModal) => set({ openModal }),
  reset: () => set({ activeChannelId: null, openModal: null }),
}))
