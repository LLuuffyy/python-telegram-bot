import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { formatEuro } from '../../utils/formatters'

export default function MOForm({ mo, onChange, tauxHoraireDefaut = 45 }) {
  const [open, setOpen] = useState(true)

  const set = (k, v) => onChange({ ...mo, [k]: v })

  const total = mo.type === 'heures'
    ? (parseFloat(mo.heures) || 0) * (parseFloat(mo.tauxHoraire) || tauxHoraireDefaut)
    : (parseFloat(mo.forfait) || 0)

  return (
    <div className="card space-y-3">
      <button onClick={() => setOpen(o => !o)} className="flex items-center justify-between w-full">
        <span className="section-title">👷 Main d'œuvre</span>
        {open ? <ChevronUp size={20} className="text-gris-texte" /> : <ChevronDown size={20} className="text-gris-texte" />}
      </button>

      {open && (
        <div className="space-y-3">
          {/* Type */}
          <div className="flex gap-3">
            {['heures', 'forfait'].map(t => (
              <button key={t} onClick={() => set('type', t)}
                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors
                  ${mo.type === t ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                {t === 'heures' ? '⏱️ Heures × taux' : '📋 Forfait fixe'}
              </button>
            ))}
          </div>

          {mo.type === 'heures' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label">Nombre d'heures</label>
                <input className="input-field" value={mo.heures || ''}
                  onChange={e => set('heures', e.target.value)} placeholder="4" inputMode="decimal" />
              </div>
              <div>
                <label className="field-label">Taux horaire (€/h HT)</label>
                <input className="input-field" value={mo.tauxHoraire || tauxHoraireDefaut}
                  onChange={e => set('tauxHoraire', e.target.value)} inputMode="decimal" />
              </div>
            </div>
          ) : (
            <div>
              <label className="field-label">Montant forfait HT (€)</label>
              <input className="input-field" value={mo.forfait || ''}
                onChange={e => set('forfait', e.target.value)} placeholder="350" inputMode="decimal" />
            </div>
          )}

          <div>
            <label className="field-label">Description de la prestation</label>
            <textarea className="input-field resize-none min-h-[60px]"
              value={mo.description || ''}
              onChange={e => set('description', e.target.value)}
              placeholder="Pose split mural + mise en service + tests..." />
          </div>

          <p className="text-right font-bold text-bleu-principal">
            Total MO : {formatEuro(total)}
          </p>
        </div>
      )}
    </div>
  )
}
