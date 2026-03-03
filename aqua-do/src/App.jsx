import { useEffect } from 'react'
import { initDB } from './db/database'
import { getAllParams } from './db/database'
import useAppStore from './store/useAppStore'

import BottomNav from './components/layout/BottomNav'
import Toast from './components/layout/Toast'

import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Releves from './pages/Releves'
import Devis from './pages/Devis'
import Parametres from './pages/Parametres'

export default function App() {
  const { page, setParams } = useAppStore()

  useEffect(() => {
    initDB().then(() => {
      getAllParams().then(setParams)
    })
  }, [])

  const PAGES = {
    dashboard:  <Dashboard />,
    clients:    <Clients />,
    releves:    <Releves />,
    devis:      <Devis />,
    parametres: <Parametres />,
  }

  return (
    <div className="max-w-lg mx-auto relative">
      {PAGES[page] || <Dashboard />}
      <BottomNav />
      <Toast />
    </div>
  )
}
