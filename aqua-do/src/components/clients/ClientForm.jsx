import { useState } from 'react'
import { Save, X } from 'lucide-react'
import { db } from '../../db/database'
import useAppStore from '../../store/useAppStore'

const INIT = { nom: '', prenom: '', adresse: '', ville: '', codePostal: '', telephone: '', email: '', type: 'particulier', notes: '' }

export default function ClientForm({ client, onDone }) {
  const [form, setForm] = useState(client ? {
    nom: client.nom || '', prenom: client.prenom || '', adresse: client.adresse || '',
    ville: client.ville || '', codePostal: client.codePostal || '',
    telephone: client.telephone || '', email: client.email || '',
    type: client.type || 'particulier', notes: client.notes || '',
  } : INIT)
  const [saving, setSaving] = useState(false)
  const { showToast } = useAppStore()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.nom.trim()) { showToast('Le nom est obligatoire', 'danger'); return }
    setSaving(true)
    try {
      const data = { ...form, createdAt: client?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() }
      if (client?.id) {
        await db.clients.update(client.id, data)
        showToast('Client modifié')
      } else {
        await db.clients.add(data)
        showToast('Client ajouté')
      }
      onDone()
    } catch (e) {
      showToast('Erreur lors de la sauvegarde', 'danger')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-in space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label">Prénom</label>
          <input className="input-field" value={form.prenom} onChange={e => set('prenom', e.target.value)} placeholder="Jean" />
        </div>
        <div>
          <label className="field-label">Nom *</label>
          <input className="input-field" value={form.nom} onChange={e => set('nom', e.target.value)} placeholder="Dupont" />
        </div>
      </div>

      <div>
        <label className="field-label">Type de client</label>
        <div className="flex gap-3">
          {['particulier', 'professionnel'].map(t => (
            <button key={t} onClick={() => set('type', t)}
              className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm capitalize transition-colors
                ${form.type === t ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
              {t === 'particulier' ? '🏠 Particulier' : '🏢 Pro'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="field-label">Adresse</label>
        <input className="input-field" value={form.adresse} onChange={e => set('adresse', e.target.value)} placeholder="12 rue de la Paix" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label">Code postal</label>
          <input className="input-field" value={form.codePostal} onChange={e => set('codePostal', e.target.value)} placeholder="75001" inputMode="numeric" />
        </div>
        <div>
          <label className="field-label">Ville</label>
          <input className="input-field" value={form.ville} onChange={e => set('ville', e.target.value)} placeholder="Paris" />
        </div>
      </div>
      <div>
        <label className="field-label">Téléphone</label>
        <input className="input-field" value={form.telephone} onChange={e => set('telephone', e.target.value)} placeholder="06 12 34 56 78" type="tel" />
      </div>
      <div>
        <label className="field-label">Email</label>
        <input className="input-field" value={form.email} onChange={e => set('email', e.target.value)} placeholder="jean@email.fr" type="email" />
      </div>
      <div>
        <label className="field-label">Notes</label>
        <textarea className="input-field min-h-[80px] resize-none" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Observations libres..." />
      </div>

      <div className="flex gap-3 pt-2">
        <button onClick={onDone} className="btn-ghost flex-1 border border-gray-200">
          <X size={18} /> Annuler
        </button>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
          <Save size={18} /> {saving ? 'Sauvegarde...' : 'Enregistrer'}
        </button>
      </div>
    </div>
  )
}
