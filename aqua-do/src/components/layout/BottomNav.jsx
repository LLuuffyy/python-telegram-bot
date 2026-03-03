import { LayoutDashboard, Users, ClipboardList, FileText, Settings } from 'lucide-react'
import useAppStore from '../../store/useAppStore'

const TABS = [
  { id: 'dashboard', label: 'Accueil',   Icon: LayoutDashboard },
  { id: 'clients',   label: 'Clients',   Icon: Users },
  { id: 'releves',   label: 'Relevés',   Icon: ClipboardList },
  { id: 'devis',     label: 'Devis',     Icon: FileText },
  { id: 'parametres',label: 'Réglages',  Icon: Settings },
]

export default function BottomNav() {
  const { page, setPage } = useAppStore()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50"
         style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="flex justify-around">
        {TABS.map(({ id, label, Icon }) => {
          const active = page === id
          return (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`flex flex-col items-center justify-center py-2 px-2 min-w-0 flex-1 min-h-[60px] transition-colors
                ${active ? 'text-bleu-principal' : 'text-gris-texte'}`}
            >
              <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
              <span className={`text-[10px] mt-1 font-semibold ${active ? 'text-bleu-principal' : 'text-gris-texte'}`}>
                {label}
              </span>
              {active && (
                <span className="absolute bottom-0 h-0.5 w-8 bg-bleu-principal rounded-full" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
