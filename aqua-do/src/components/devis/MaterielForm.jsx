import { useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { formatEuro } from '../../utils/formatters'

const UNITE_DEFAUT = { marque: '', modele: '', puissance: '', prixAchat: '', prixVente: '', qte: 1, typeUnite: 'interieure' }

export default function MaterielForm({ unites, onChange, coeffRevente = 1.71 }) {
  const [open, setOpen] = useState(true)

  function addUnite(typeUnite) {
    onChange([...unites, { ...UNITE_DEFAUT, typeUnite, id: Date.now() }])
  }

  function removeUnite(idx) {
    onChange(unites.filter((_, i) => i !== idx))
  }

  function updateUnite(idx, field, value) {
    const updated = unites.map((u, i) => {
      if (i !== idx) return u
      const next = { ...u, [field]: value }
      if (field === 'prixAchat') {
        next.prixVente = String(Math.round(parseFloat(value || 0) * coeffRevente * 100) / 100)
      }
      return next
    })
    onChange(updated)
  }

  const internes = unites.filter(u => u.typeUnite === 'interieure')
  const externes = unites.filter(u => u.typeUnite === 'exterieure')

  return (
    <div className="card space-y-4">
      <button onClick={() => setOpen(o => !o)} className="flex items-center justify-between w-full">
        <span className="section-title">❄️ Matériel</span>
        {open ? <ChevronUp size={20} className="text-gris-texte" /> : <ChevronDown size={20} className="text-gris-texte" />}
      </button>

      {open && (
        <div className="space-y-4">
          {/* Unités intérieures */}
          <div>
            <p className="text-sm font-semibold text-gris-texte mb-2">Unités intérieures</p>
            {internes.map((u, rawIdx) => {
              const idx = unites.indexOf(u)
              return <UniteRow key={u.id} unite={u} idx={idx} onUpdate={updateUnite} onRemove={removeUnite} />
            })}
            <button onClick={() => addUnite('interieure')} className="btn-secondary w-full !py-2 text-sm mt-2">
              <Plus size={16} /> Ajouter unité intérieure
            </button>
          </div>

          <div className="divider" />

          {/* Unités extérieures */}
          <div>
            <p className="text-sm font-semibold text-gris-texte mb-2">Unités extérieures</p>
            {externes.map((u) => {
              const idx = unites.indexOf(u)
              return <UniteRow key={u.id} unite={u} idx={idx} onUpdate={updateUnite} onRemove={removeUnite} />
            })}
            <button onClick={() => addUnite('exterieure')} className="btn-secondary w-full !py-2 text-sm mt-2">
              <Plus size={16} /> Ajouter unité extérieure
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function UniteRow({ unite, idx, onUpdate, onRemove }) {
  return (
    <div className="bg-gris-fond rounded-xl p-3 space-y-2 mb-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="field-label text-[11px]">Marque</label>
          <input className="input-field !py-2 text-sm" value={unite.marque}
            onChange={e => onUpdate(idx, 'marque', e.target.value)} placeholder="Daikin" />
        </div>
        <div>
          <label className="field-label text-[11px]">Modèle</label>
          <input className="input-field !py-2 text-sm" value={unite.modele}
            onChange={e => onUpdate(idx, 'modele', e.target.value)} placeholder="FTXC35C" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="field-label text-[11px]">Puissance (kW)</label>
          <input className="input-field !py-2 text-sm" value={unite.puissance}
            onChange={e => onUpdate(idx, 'puissance', e.target.value)} placeholder="3.5" inputMode="decimal" />
        </div>
        <div>
          <label className="field-label text-[11px]">Achat HT (€)</label>
          <input className="input-field !py-2 text-sm" value={unite.prixAchat}
            onChange={e => onUpdate(idx, 'prixAchat', e.target.value)} placeholder="350" inputMode="decimal" />
        </div>
        <div>
          <label className="field-label text-[11px]">Vente HT (€)</label>
          <input className="input-field !py-2 text-sm" value={unite.prixVente}
            onChange={e => onUpdate(idx, 'prixVente', e.target.value)} placeholder="598" inputMode="decimal" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="field-label text-[11px] mb-0">Qté :</label>
          <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200">
            <button onClick={() => onUpdate(idx, 'qte', Math.max(1, (parseInt(unite.qte) || 1) - 1))}
              className="px-3 py-1 text-lg font-bold text-bleu-principal">−</button>
            <span className="w-6 text-center font-semibold">{unite.qte}</span>
            <button onClick={() => onUpdate(idx, 'qte', (parseInt(unite.qte) || 1) + 1)}
              className="px-3 py-1 text-lg font-bold text-bleu-principal">+</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-bleu-principal">
            {formatEuro((parseFloat(unite.prixVente) || 0) * (parseInt(unite.qte) || 1))}
          </span>
          <button onClick={() => onRemove(idx)} className="text-danger p-1">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
