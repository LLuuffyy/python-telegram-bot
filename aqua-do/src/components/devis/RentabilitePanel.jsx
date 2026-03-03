import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'
import { formatEuro } from '../../utils/formatters'
import { couleurBenefice } from '../../utils/calculs'

export default function RentabilitePanel({ rentabilite, objectif = 0 }) {
  const { caMatHT, caMOHT, chargesURSSAF_mat, chargesURSSAF_mo, totalCharges, coutAchatTTC, beneficeNet } = rentabilite

  const couleur = couleurBenefice(beneficeNet, objectif)

  const colorMap = {
    succes:    { text: 'text-succes',    bg: 'bg-green-50 border-green-200',  Icon: TrendingUp },
    attention: { text: 'text-attention', bg: 'bg-yellow-50 border-yellow-200', Icon: AlertTriangle },
    danger:    { text: 'text-danger',    bg: 'bg-red-50 border-red-200',      Icon: TrendingDown },
  }
  const { text, bg, Icon } = colorMap[couleur]

  return (
    <div className="card">
      <p className="section-title mb-3">📊 Analyse de rentabilité</p>

      <div className="space-y-1.5 text-sm">
        <Ligne label="CA Marchandises HT" value={caMatHT} />
        <Ligne label={`Charges URSSAF mat (13,3%)`} value={-chargesURSSAF_mat} negative />
        <div className="divider" />
        <Ligne label="CA Prestations / MO HT" value={caMOHT} />
        <Ligne label={`Charges URSSAF MO (22,9%)`} value={-chargesURSSAF_mo} negative />
        <div className="divider" />
        <Ligne label="Total charges URSSAF" value={-totalCharges} negative bold />
        <div className="divider" />
        <Ligne label="Coût d'achat matériel (TTC)" value={-coutAchatTTC} negative />
      </div>

      {/* Bénéfice net */}
      <div className={`mt-4 border-2 rounded-xl px-4 py-3 ${bg}`}>
        <div className="flex items-center gap-2 mb-1">
          <Icon size={18} className={text} />
          <span className="font-bold text-anthracite text-sm">BÉNÉFICE NET ESTIMÉ</span>
        </div>
        <p className={`font-titre font-bold text-3xl ${text}`}>{formatEuro(beneficeNet)}</p>
        {objectif > 0 && (
          <p className="text-xs text-gris-texte mt-1">
            Objectif : {formatEuro(objectif)}
            {beneficeNet < objectif && ` · Il manque ${formatEuro(objectif - beneficeNet)}`}
          </p>
        )}
      </div>
    </div>
  )
}

function Ligne({ label, value, negative, bold }) {
  const display = Math.abs(value)
  const sign = negative ? '-' : ''
  return (
    <div className={`flex justify-between ${bold ? 'font-bold text-anthracite' : 'text-gris-texte'}`}>
      <span>{label}</span>
      <span className={negative ? 'text-danger' : 'text-anthracite'}>
        {sign}{formatEuro(display)}
      </span>
    </div>
  )
}
