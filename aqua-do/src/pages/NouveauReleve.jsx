import { useState, useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Save, Camera } from 'lucide-react'
import { db } from '../db/database'
import Header from '../components/layout/Header'
import PhotoCapture from '../components/releve/PhotoCapture'
import PhotoGallery from '../components/releve/PhotoGallery'
import useAppStore from '../store/useAppStore'
import { dateAujourdhui, nomComplet } from '../utils/formatters'

const INIT = {
  clientId: '', date: dateAujourdhui(), adresse: '',
  typeLogement: 'maison', surface: '', nbPieces: '', etage: '',
  installationType: 'aucune', installationEtat: 'inexistant', marqueExistant: '',
  longeurLiaison: '', passage: 'apparent', difficulteAcces: 'facile',
  disjoncteurDedie: 'non', notes: '',
}

export default function NouveauReleve() {
  const [form, setForm] = useState(INIT)
  const [releveId, setReleveId] = useState(null)
  const [section, setSection] = useState('general')
  const [saving, setSaving] = useState(false)
  const { showToast, setPage } = useAppStore()

  const clients = useLiveQuery(() => db.clients.orderBy('nom').toArray(), [])
  const photos = useLiveQuery(
    () => releveId ? db.photos.where('releveId').equals(releveId).toArray() : [],
    [releveId]
  )

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    if (!form.clientId) { showToast('Sélectionnez un client', 'danger'); return }
    setSaving(true)
    try {
      const data = { ...form, statut: 'en_cours', createdAt: new Date().toISOString() }
      if (releveId) {
        await db.releves.update(releveId, data)
        showToast('Relevé mis à jour')
      } else {
        const id = await db.releves.add(data)
        setReleveId(id)
        showToast('Relevé enregistré')
      }
    } catch {
      showToast('Erreur lors de la sauvegarde', 'danger')
    } finally {
      setSaving(false)
    }
  }

  const SECTIONS = [
    { id: 'general',     label: 'Général' },
    { id: 'installation',label: 'Installation' },
    { id: 'chantier',    label: 'Chantier' },
    { id: 'photos',      label: `Photos (${photos?.length || 0})` },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-gris-fond pb-24">
      <Header title="Nouveau relevé" showBack onBack={() => setPage('releves')} />

      {/* Onglets de section */}
      <div className="sticky top-[57px] z-30 bg-white border-b border-gray-100 px-4 flex gap-1 overflow-x-auto">
        {SECTIONS.map(s => (
          <button key={s.id} onClick={() => setSection(s.id)}
            className={`py-3 px-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors
              ${section === s.id ? 'border-bleu-principal text-bleu-principal' : 'border-transparent text-gris-texte'}`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        {section === 'general' && (
          <div className="card space-y-4 fade-in">
            <p className="section-title">Informations générales</p>
            <div>
              <label className="field-label">Client *</label>
              <select className="select-field" value={form.clientId} onChange={e => set('clientId', e.target.value)}>
                <option value="">— Sélectionner un client —</option>
                {(clients || []).map(c => (
                  <option key={c.id} value={c.id}>{nomComplet(c)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Date du relevé</label>
              <input className="input-field" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div>
              <label className="field-label">Adresse du chantier</label>
              <input className="input-field" value={form.adresse} onChange={e => set('adresse', e.target.value)} placeholder="Adresse si différente du client" />
            </div>
            <div>
              <label className="field-label">Type de logement</label>
              <div className="grid grid-cols-2 gap-2">
                {[['maison','🏠 Maison'],['appartement','🏢 Appartement'],['bureau','💼 Bureau'],['local','🏪 Local commercial']].map(([v,l]) => (
                  <button key={v} onClick={() => set('typeLogement', v)}
                    className={`py-3 rounded-xl border-2 text-sm font-semibold transition-colors
                      ${form.typeLogement === v ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="field-label">Surface (m²)</label>
                <input className="input-field" value={form.surface} onChange={e => set('surface', e.target.value)} placeholder="80" inputMode="decimal" />
              </div>
              <div>
                <label className="field-label">Nb pièces</label>
                <input className="input-field" value={form.nbPieces} onChange={e => set('nbPieces', e.target.value)} placeholder="3" inputMode="numeric" />
              </div>
              <div>
                <label className="field-label">Étage</label>
                <input className="input-field" value={form.etage} onChange={e => set('etage', e.target.value)} placeholder="2" inputMode="numeric" />
              </div>
            </div>
          </div>
        )}

        {section === 'installation' && (
          <div className="card space-y-4 fade-in">
            <p className="section-title">Installation existante</p>
            <div>
              <label className="field-label">Type d'installation</label>
              <select className="select-field" value={form.installationType} onChange={e => set('installationType', e.target.value)}>
                <option value="aucune">Aucune</option>
                <option value="split_mural">Split mural</option>
                <option value="gainable">Gainable</option>
                <option value="multi_split">Multi-split</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div>
              <label className="field-label">État général</label>
              <div className="grid grid-cols-2 gap-2">
                {[['bon','✅ Bon'],['moyen','⚠️ Moyen'],['a_remplacer','❌ À remplacer'],['inexistant','🚫 Inexistant']].map(([v,l]) => (
                  <button key={v} onClick={() => set('installationEtat', v)}
                    className={`py-3 rounded-xl border-2 text-sm font-semibold transition-colors
                      ${form.installationEtat === v ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="field-label">Marque / modèle existant</label>
              <input className="input-field" value={form.marqueExistant} onChange={e => set('marqueExistant', e.target.value)} placeholder="Ex: Daikin FTXC35..." />
            </div>
          </div>
        )}

        {section === 'chantier' && (
          <div className="card space-y-4 fade-in">
            <p className="section-title">Caractéristiques chantier</p>
            <div>
              <label className="field-label">Longueur liaison frigorifique (m)</label>
              <input className="input-field" value={form.longeurLiaison} onChange={e => set('longeurLiaison', e.target.value)} placeholder="6" inputMode="decimal" />
            </div>
            <div>
              <label className="field-label">Passage de la liaison</label>
              <div className="grid grid-cols-2 gap-2">
                {[['apparent','Apparent'],['goulotte','Goulotte'],['encastre','Encastré'],['mixte','Mixte']].map(([v,l]) => (
                  <button key={v} onClick={() => set('passage', v)}
                    className={`py-3 rounded-xl border-2 text-sm font-semibold transition-colors
                      ${form.passage === v ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="field-label">Difficulté d'accès</label>
              <div className="grid grid-cols-2 gap-2">
                {[['facile','😊 Facile'],['moyen','😐 Moyen'],['difficile','😓 Difficile'],['tres_difficile','😱 Très difficile']].map(([v,l]) => (
                  <button key={v} onClick={() => set('difficulteAcces', v)}
                    className={`py-3 rounded-xl border-2 text-sm font-semibold transition-colors
                      ${form.difficulteAcces === v ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="field-label">Disjoncteur dédié</label>
              <div className="flex gap-3">
                {[['oui','✅ Oui'],['non','❌ Non'],['a_creer','🔧 À créer']].map(([v,l]) => (
                  <button key={v} onClick={() => set('disjoncteurDedie', v)}
                    className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-colors
                      ${form.disjoncteurDedie === v ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="field-label">Notes libres</label>
              <textarea className="input-field resize-none min-h-[80px]" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Observations particulières..." />
            </div>
          </div>
        )}

        {section === 'photos' && (
          <div className="space-y-4 fade-in">
            {!releveId ? (
              <div className="card">
                <p className="text-sm text-attention font-semibold text-center py-4">
                  ⚠️ Enregistrez d'abord le relevé pour pouvoir ajouter des photos
                </p>
              </div>
            ) : (
              <>
                <div className="card">
                  <PhotoCapture releveId={releveId} onPhotoAdded={() => {}} />
                </div>
                <div className="card">
                  <p className="section-title mb-3">Galerie ({photos?.length || 0} photos)</p>
                  <PhotoGallery photos={photos || []} />
                </div>
              </>
            )}
          </div>
        )}

        {/* Bouton sauvegarder */}
        <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
          <Save size={20} /> {saving ? 'Sauvegarde...' : 'Enregistrer le relevé'}
        </button>
      </div>
    </div>
  )
}
