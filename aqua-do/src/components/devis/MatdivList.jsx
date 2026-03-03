import { useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { formatEuro } from '../../utils/formatters'

const ITEMS_PREDEFINIS = [
  'Liaison frigorifique (ml)',
  'Câble électrique (ml)',
  'Support mural extérieur',
  'Fourreau / goulotte (ml)',
  'Platine de fixation',
  'Fluide R32 (kg)',
  'Kit de fixation',
  'Raccord flare',
  'Vanne d\'arrêt',
  'Condensat (ml)',
]

const ITEM_DEFAUT = { designation: '', qte: 1, prixAchat: '', prixVente: '' }

export default function MatdivList({ items, onChange, coeffRevente = 1.71 }) {
  const [open, setOpen] = useState(true)
  const [showPredefinis, setShowPredefinis] = useState(false)

  function addItem(designation = '') {
    onChange([...items, { ...ITEM_DEFAUT, designation, id: Date.now() }])
    setShowPredefinis(false)
  }

  function removeItem(idx) {
    onChange(items.filter((_, i) => i !== idx))
  }

  function updateItem(idx, field, value) {
    const updated = items.map((item, i) => {
      if (i !== idx) return item
      const next = { ...item, [field]: value }
      if (field === 'prixAchat') {
        next.prixVente = String(Math.round(parseFloat(value || 0) * coeffRevente * 100) / 100)
      }
      return next
    })
    onChange(updated)
  }

  const total = items.reduce((s, it) => s + (parseFloat(it.prixVente) || 0) * (parseFloat(it.qte) || 1), 0)

  return (
    <div className="card space-y-3">
      <button onClick={() => setOpen(o => !o)} className="flex items-center justify-between w-full">
        <span className="section-title">🔧 Matériel divers</span>
        {open ? <ChevronUp size={20} className="text-gris-texte" /> : <ChevronDown size={20} className="text-gris-texte" />}
      </button>

      {open && (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={item.id} className="bg-gris-fond rounded-xl p-3 space-y-2">
              <div className="flex gap-2">
                <input className="input-field flex-1 !py-2 text-sm" value={item.designation}
                  onChange={e => updateItem(idx, 'designation', e.target.value)} placeholder="Désignation" />
                <button onClick={() => removeItem(idx)} className="text-danger p-2 flex-shrink-0">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="field-label text-[11px]">Qté</label>
                  <input className="input-field !py-2 text-sm" value={item.qte}
                    onChange={e => updateItem(idx, 'qte', e.target.value)} inputMode="decimal" />
                </div>
                <div>
                  <label className="field-label text-[11px]">Achat HT</label>
                  <input className="input-field !py-2 text-sm" value={item.prixAchat}
                    onChange={e => updateItem(idx, 'prixAchat', e.target.value)} placeholder="0.00" inputMode="decimal" />
                </div>
                <div>
                  <label className="field-label text-[11px]">Vente HT</label>
                  <input className="input-field !py-2 text-sm" value={item.prixVente}
                    onChange={e => updateItem(idx, 'prixVente', e.target.value)} placeholder="0.00" inputMode="decimal" />
                </div>
              </div>
              <p className="text-right text-sm font-semibold text-bleu-principal">
                = {formatEuro((parseFloat(item.prixVente) || 0) * (parseFloat(item.qte) || 1))}
              </p>
            </div>
          ))}

          {/* Boutons ajout */}
          <div className="relative">
            <button onClick={() => setShowPredefinis(s => !s)} className="btn-secondary w-full !py-2 text-sm">
              <Plus size={16} /> Ajouter un article
            </button>
            {showPredefinis && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-10 mt-1 max-h-64 overflow-y-auto">
                {ITEMS_PREDEFINIS.map(label => (
                  <button key={label} onClick={() => addItem(label)}
                    className="w-full text-left px-4 py-3 text-sm hover:bg-gris-fond border-b border-gray-100 last:border-0">
                    {label}
                  </button>
                ))}
                <button onClick={() => addItem('')}
                  className="w-full text-left px-4 py-3 text-sm font-semibold text-bleu-principal hover:bg-gris-fond">
                  + Saisie libre
                </button>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <p className="text-right text-sm font-bold text-anthracite pt-1">
              Total matdiv : <span className="text-bleu-principal">{formatEuro(total)}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
