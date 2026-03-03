import { useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'
import { db } from '../../db/database'
import useAppStore from '../../store/useAppStore'

const CATEGORIES = [
  { id: 'generale',       label: '🏠 Vue générale' },
  { id: 'interieure',     label: '❄️ Unité intérieure' },
  { id: 'exterieure',     label: '🌡️ Unité extérieure' },
  { id: 'electrique',     label: '🔌 Tableau électrique' },
  { id: 'liaison',        label: '📏 Chemin de liaison' },
  { id: 'autre',          label: '📝 Autre' },
]

export default function PhotoCapture({ releveId, onPhotoAdded }) {
  const inputRef = useRef()
  const [categorie, setCategorie] = useState('generale')
  const [legende, setLegende] = useState('')
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const { showToast } = useAppStore()

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setPreview(ev.target.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  async function savePhoto() {
    if (!preview) return
    setSaving(true)
    try {
      await db.photos.add({
        releveId,
        categorie,
        legende: legende.trim(),
        data: preview,
        createdAt: new Date().toISOString(),
      })
      setPreview(null)
      setLegende('')
      showToast('Photo ajoutée')
      onPhotoAdded?.()
    } catch {
      showToast('Erreur lors de la sauvegarde de la photo', 'danger')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* Sélecteur de catégorie */}
      <div>
        <label className="field-label">Catégorie</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button key={c.id} onClick={() => setCategorie(c.id)}
              className={`px-3 py-2 rounded-xl text-sm font-semibold border-2 transition-colors
                ${categorie === c.id ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte bg-white'}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview + légende */}
      {preview ? (
        <div className="space-y-3">
          <div className="relative">
            <img src={preview} alt="preview" className="w-full h-48 object-cover rounded-xl" />
            <button onClick={() => setPreview(null)}
              className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1">
              <X size={16} />
            </button>
          </div>
          <input className="input-field" value={legende} onChange={e => setLegende(e.target.value)}
            placeholder="Légende optionnelle..." />
          <button onClick={savePhoto} disabled={saving} className="btn-primary w-full">
            {saving ? 'Enregistrement...' : 'Enregistrer la photo'}
          </button>
        </div>
      ) : (
        <>
          <input ref={inputRef} type="file" accept="image/*" capture="environment"
            className="hidden" onChange={handleFileChange} />
          <button onClick={() => inputRef.current?.click()} className="btn-secondary w-full">
            <Camera size={20} /> Prendre une photo
          </button>
        </>
      )}
    </div>
  )
}
