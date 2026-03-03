import { useState } from 'react'
import { Target, Calculator } from 'lucide-react'
import { backCalcMatdiv } from '../../utils/calculs'
import { formatEuro } from '../../utils/formatters'

export default function ObjectifCalculator({ objectif, onObjectifChange, beneficeNet, caMOHT, coutAchatHT, params }) {
  const [showResult, setShowResult] = useState(false)
  const [matdivNecessaire, setMatdivNecessaire] = useState(null)

  function calculer() {
    const result = backCalcMatdiv(
      parseFloat(objectif) || 0,
      caMOHT,
      coutAchatHT,
      0,
      params,
    )
    setMatdivNecessaire(result)
    setShowResult(true)
  }

  const diff = beneficeNet - (parseFloat(objectif) || 0)
  const atteint = diff >= 0

  return (
    <div className="card space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <Target size={20} className="text-bleu-principal" />
        <p className="section-title">Objectif de bénéfice</p>
      </div>

      <div>
        <label className="field-label">Je veux gagner (€ net)</label>
        <div className="relative">
          <input
            className="input-field pr-8"
            value={objectif}
            onChange={e => { onObjectifChange(e.target.value); setShowResult(false) }}
            placeholder="400"
            inputMode="decimal"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gris-texte font-bold">€</span>
        </div>
      </div>

      {objectif > 0 && (
        <div className={`rounded-xl px-4 py-3 text-sm font-semibold ${atteint ? 'bg-green-50 text-succes' : 'bg-yellow-50 text-attention'}`}>
          {atteint
            ? `✅ Objectif atteint ! Bénéfice actuel : ${formatEuro(beneficeNet)}`
            : `⚠️ Il manque ${formatEuro(Math.abs(diff))} — Bénéfice actuel : ${formatEuro(beneficeNet)}`}
        </div>
      )}

      {!atteint && objectif > 0 && (
        <button onClick={calculer} className="btn-secondary w-full">
          <Calculator size={18} /> Calculer le matdiv nécessaire
        </button>
      )}

      {showResult && matdivNecessaire !== null && (
        <div className="bg-bleu-clair rounded-xl px-4 py-3 text-sm">
          <p className="font-bold text-bleu-fonce">Résultat du calcul :</p>
          <p className="text-anthracite mt-1">
            Tu dois facturer au moins{' '}
            <span className="font-bold text-bleu-fonce text-base">{formatEuro(matdivNecessaire)}</span>{' '}
            HT de CA marchandises total pour atteindre ton objectif de {formatEuro(parseFloat(objectif))}.
          </p>
          <p className="text-gris-texte text-xs mt-2">
            (Calcul tenant compte des charges URSSAF marchandises {params?.taux_urssaf_mat || 13.3}%)
          </p>
        </div>
      )}
    </div>
  )
}
