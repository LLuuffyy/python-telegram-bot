import { useState } from 'react'
import { Trash2, ZoomIn, X } from 'lucide-react'
import { db } from '../../db/database'
import useAppStore from '../../store/useAppStore'

const CAT_LABELS = {
  generale:   '🏠 Vue générale',
  interieure: '❄️ Unité intérieure',
  exterieure: '🌡️ Unité extérieure',
  electrique: '🔌 Tableau élec.',
  liaison:    '📏 Liaison',
  autre:      '📝 Autre',
}

export default function PhotoGallery({ photos, onRefresh }) {
  const [lightbox, setLightbox] = useState(null)
  const { showToast } = useAppStore()

  async function deletePhoto(photo) {
    if (!confirm('Supprimer cette photo ?')) return
    await db.photos.delete(photo.id)
    showToast('Photo supprimée')
    onRefresh?.()
  }

  if (!photos?.length) {
    return (
      <p className="text-center text-gris-texte text-sm py-6">
        Aucune photo pour ce relevé
      </p>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {photos.map(p => (
          <div key={p.id} className="relative group rounded-xl overflow-hidden bg-gray-100">
            <img src={p.data} alt={p.legende || p.categorie} className="w-full h-36 object-cover" />
            <div className="absolute inset-0 bg-black/30 opacity-0 group-active:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button onClick={() => setLightbox(p)} className="bg-white/90 rounded-full p-2">
                <ZoomIn size={18} className="text-anthracite" />
              </button>
              <button onClick={() => deletePhoto(p)} className="bg-red-500 rounded-full p-2">
                <Trash2 size={18} className="text-white" />
              </button>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
              <p className="text-white text-[10px] font-semibold">{CAT_LABELS[p.categorie] || p.categorie}</p>
              {p.legende && <p className="text-white/80 text-[10px] truncate">{p.legende}</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col" onClick={() => setLightbox(null)}>
          <div className="flex justify-between items-center px-4 py-3">
            <p className="text-white font-semibold">{CAT_LABELS[lightbox.categorie]}</p>
            <button className="text-white"><X size={24} /></button>
          </div>
          <img src={lightbox.data} alt={lightbox.legende} className="flex-1 object-contain w-full" onClick={e => e.stopPropagation()} />
          {lightbox.legende && (
            <p className="text-white/80 text-center py-3 text-sm">{lightbox.legende}</p>
          )}
        </div>
      )}
    </>
  )
}
