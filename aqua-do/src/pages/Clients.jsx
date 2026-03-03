import { useState, useEffect } from 'react'
import { Plus, Search, Users } from 'lucide-react'
import { db } from '../db/database'
import { useLiveQuery } from 'dexie-react-hooks'
import ClientCard from '../components/clients/ClientCard'
import ClientForm from '../components/clients/ClientForm'
import Header from '../components/layout/Header'
import useAppStore from '../store/useAppStore'
import { nomComplet } from '../utils/formatters'

export default function Clients() {
  const [mode, setMode] = useState('list') // 'list' | 'form' | 'detail'
  const [search, setSearch] = useState('')
  const [editClient, setEditClient] = useState(null)
  const { showToast, setPage } = useAppStore()

  const clients = useLiveQuery(() =>
    db.clients.orderBy('nom').toArray()
  , [])

  const filtered = (clients || []).filter(c => {
    const q = search.toLowerCase()
    return (
      (c.nom || '').toLowerCase().includes(q) ||
      (c.prenom || '').toLowerCase().includes(q) ||
      (c.ville || '').toLowerCase().includes(q)
    )
  })

  async function handleDelete(client) {
    if (!confirm(`Supprimer ${nomComplet(client)} ?`)) return
    await db.clients.delete(client.id)
    showToast('Client supprimé')
  }

  if (mode === 'form') {
    return (
      <div className="flex flex-col min-h-screen bg-gris-fond pb-20">
        <Header title={editClient ? 'Modifier le client' : 'Nouveau client'} showBack onBack={() => { setMode('list'); setEditClient(null) }} />
        <div className="p-4">
          <ClientForm client={editClient} onDone={() => { setMode('list'); setEditClient(null) }} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-gris-fond pb-20">
      <Header />

      <div className="p-4 space-y-4">
        {/* Recherche */}
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gris-texte" />
          <input className="input-field pl-10" placeholder="Rechercher par nom ou ville..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Bouton nouveau */}
        <button onClick={() => { setEditClient(null); setMode('form') }} className="btn-primary w-full">
          <Plus size={20} /> Nouveau client
        </button>

        {/* Liste */}
        {!clients ? (
          <p className="text-center text-gris-texte py-10">Chargement...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gris-texte font-semibold">
              {search ? 'Aucun résultat' : 'Aucun client encore'}
            </p>
            {!search && <p className="text-gris-texte text-sm mt-1">Ajoutez votre premier client</p>}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(client => (
              <ClientCard
                key={client.id}
                client={client}
                onSelect={() => {}}
                onEdit={c => { setEditClient(c); setMode('form') }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
