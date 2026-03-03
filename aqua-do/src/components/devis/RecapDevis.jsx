import { formatEuro } from '../../utils/formatters'

export default function RecapDevis({ totaux }) {
  const { totalMatHT, totalMatdivHT, totalMOHT, totalHT, tva, totalTTC } = totaux

  return (
    <div className="card">
      <p className="section-title mb-3">📋 Récapitulatif devis</p>
      <div className="space-y-2 text-sm">
        <Line label="Total matériel HT" value={totalMatHT} />
        <Line label="Total matdiv HT" value={totalMatdivHT} />
        <Line label="Total main d'œuvre HT" value={totalMOHT} />
        <div className="divider" />
        <div className="flex justify-between font-bold text-anthracite">
          <span>TOTAL HT</span>
          <span>{formatEuro(totalHT)}</span>
        </div>
        <div className="flex justify-between text-gris-texte">
          <span>TVA incluse</span>
          <span>{formatEuro(tva)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg text-bleu-principal bg-bleu-clair rounded-xl px-3 py-2 mt-2">
          <span>TOTAL TTC</span>
          <span>{formatEuro(totalTTC)}</span>
        </div>
      </div>
    </div>
  )
}

function Line({ label, value }) {
  return (
    <div className="flex justify-between text-gris-texte">
      <span>{label}</span>
      <span className="font-medium text-anthracite">{formatEuro(value)}</span>
    </div>
  )
}
