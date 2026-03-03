import { ArrowLeft } from 'lucide-react'
import useAppStore from '../../store/useAppStore'

const TITLES = {
  dashboard:  'Tableau de bord',
  clients:    'Clients',
  releves:    'Relevés terrain',
  devis:      'Devis',
  parametres: 'Paramètres',
}

export default function Header({ title, showBack, onBack }) {
  const { page } = useAppStore()
  const displayTitle = title || TITLES[page] || ''

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="flex items-center gap-3 px-4 py-3">
        {showBack && (
          <button onClick={onBack} className="btn-ghost !px-2 !py-2 !min-h-0">
            <ArrowLeft size={22} />
          </button>
        )}
        <img src="/ADC.svg" alt="Aqua Do Climatisation" className="h-9 w-auto object-contain" />
        <h1 className="font-titre font-bold text-anthracite text-lg tracking-wide leading-tight">
          {displayTitle}
        </h1>
      </div>
    </header>
  )
}
