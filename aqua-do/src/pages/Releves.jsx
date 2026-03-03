import { useState } from 'react'
import { Plus, ClipboardList, ChevronRight, Trash2, FileText } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import Header from '../components/layout/Header'
import NouveauReleve from './NouveauReleve'
import useAppStore from '../store/useAppStore'
import { formatDate, nomComplet, labelStatut, badgeStatut } from '../utils/formatters'

export default function Releves() {
  const [mode, setMode] = useState('list') // 'list' | 'nouveau'
  const { showToast, setPage, setReleveActif } = useAppStore()

  const releves = useLiveQuery(async () => {
    const rels = await db.releves.orderBy('createdAt').reverse().toArray()
    return Promise.all(rels.map(async r => {
      const client = r.clientId ? await db.clients.get(parseInt(r.clientId)) : null
      return { ...r, client }
    }))
  }, [])

  async function handleDelete(releve) {
    if (!confirm('Supprimer ce relevé et ses photos ?')) return
    await db.photos.where('releveId').equals(releve.id).delete()
    await db.releves.delete(releve.id)
    showToast('Relevé supprimé')
  }

  function goToDevis(releve) {
    setReleveActif(releve)
    setPage('devis')
  }

  if (mode === 'nouveau') {
    return <NouveauReleve onBack={() => setMode('list')} />
  }

  return (
    <div className="flex flex-col min-h-screen bg-gris-fond pb-20">
      <Header title="Relevés terrain" />
      <div className="p-4 space-y-4">
        <button onClick={() => setMode('nouveau')} className="btn-primary w-full">
          <Plus size={20} /> Nouveau relevé
        </button>

        {!releves ? (
          <p className="text-center text-gris-texte py-10">Chargement...</p>
        ) : releves.length === 0 ? (
          <div className="text-center py-16">
            <ClipboardList size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gris-texte font-semibold">Aucun relevé</p>
            <p className="text-gris-texte text-sm mt-1">Commencez votre premier relevé terrain</p>
          </div>
        ) : (
          <div className="space-y-3">
            {releves.map(r => (
              <div key={r.id} className="card fade-in">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-anthracite truncate">
                        {r.client ? nomComplet(r.client) : 'Client inconnu'}
                      </p>
                      <span className={badgeStatut(r.statut)}>{labelStatut(r.statut)}</span>
                    </div>
                    {r.adresse && <p className="text-gris-texte text-sm truncate mt-0.5">{r.adresse}</p>}
                    <p className="text-gris-texte text-xs mt-1">
                      {formatDate(r.date || r.createdAt)} · {r.typeLogement} · {r.surface ? `${r.surface} m²` : ''}
                    </p>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 flex-shrink-0 mt-1" />
                </div>
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button onClick={() => goToDevis(r)} className="btn-primary flex-1 !py-2 text-sm">
                    <FileText size={15} /> Créer devis
                  </button>
                  <button onClick={() => handleDelete(r)} className="btn-danger !py-2 !px-3">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
