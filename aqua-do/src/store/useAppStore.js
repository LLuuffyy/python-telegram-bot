import { create } from 'zustand'

const useAppStore = create((set) => ({
  // Page active
  page: 'dashboard',
  setPage: (page) => set({ page }),

  // Client sélectionné
  clientActif: null,
  setClientActif: (client) => set({ clientActif: client }),

  // Relevé actif
  releveActif: null,
  setReleveActif: (releve) => set({ releveActif: releve }),

  // Devis actif
  devisActif: null,
  setDevisActif: (devis) => set({ devisActif: devis }),

  // Paramètres chargés
  params: {},
  setParams: (params) => set({ params }),

  // Notification toast
  toast: null,
  showToast: (message, type = 'succes') => {
    set({ toast: { message, type } })
    setTimeout(() => set({ toast: null }), 3000)
  },
}))

export default useAppStore
