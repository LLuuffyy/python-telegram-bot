import * as XLSX from 'xlsx'
import { formatDate } from '../../utils/formatters'

/**
 * Exporte le suivi financier vers Excel (.xlsx)
 * @param {Array}  devisList  — tableau de devis enrichis avec client + rentabilité
 * @param {Object} params     — paramètres de l'app
 */
export function exportExcel(devisList = [], params = {}) {
  const wb = XLSX.utils.book_new()

  // ─── Feuille 1 : Devis ────────────────────────────────────────────────────
  const rowsDevis = devisList.map(d => ({
    'N° Devis':          d.numero || '',
    'Date':              formatDate(d.createdAt),
    'Client':            d.clientNom || '',
    'Total HT':          d.totalHT || 0,
    'CA Mat HT':         d.caMatHT || 0,
    'CA MO HT':          d.caMOHT || 0,
    'TVA':               d.tva || 0,
    'Total TTC':         d.totalTTC || 0,
    'Charges URSSAF':    d.totalCharges || 0,
    'Coût Achat TTC':    d.coutAchatTTC || 0,
    'Bénéfice Net':      d.beneficeNet || 0,
    'Statut':            d.statut || 'en_cours',
  }))

  const wsDevis = XLSX.utils.json_to_sheet(rowsDevis)
  styleHeader(wsDevis, rowsDevis.length)
  setColWidths(wsDevis, [15, 12, 25, 12, 12, 12, 10, 12, 15, 14, 14, 12])
  XLSX.utils.book_append_sheet(wb, wsDevis, 'Devis')

  // ─── Feuille 2 : Mensuel ─────────────────────────────────────────────────
  const parMois = {}
  devisList.forEach(d => {
    const mois = (d.createdAt || '').substring(0, 7)
    if (!parMois[mois]) parMois[mois] = { caHT: 0, charges: 0, benefice: 0, nb: 0 }
    parMois[mois].caHT     += d.totalHT || 0
    parMois[mois].charges  += d.totalCharges || 0
    parMois[mois].benefice += d.beneficeNet || 0
    parMois[mois].nb       += 1
  })

  const rowsMensuel = Object.entries(parMois)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mois, v]) => ({
      'Mois':           mois,
      'CA HT':          Math.round(v.caHT * 100) / 100,
      'Charges URSSAF': Math.round(v.charges * 100) / 100,
      'Bénéfice Net':   Math.round(v.benefice * 100) / 100,
      'Nb Devis':       v.nb,
    }))

  const wsMensuel = XLSX.utils.json_to_sheet(rowsMensuel)
  styleHeader(wsMensuel, rowsMensuel.length)
  setColWidths(wsMensuel, [12, 14, 16, 14, 10])
  XLSX.utils.book_append_sheet(wb, wsMensuel, 'Mensuel')

  // ─── Feuille 3 : Paramètres ───────────────────────────────────────────────
  const rowsParams = [
    { 'Paramètre': 'Taux URSSAF marchandises (%)', 'Valeur': params.taux_urssaf_mat || 13.3 },
    { 'Paramètre': 'Taux URSSAF prestations (%)',  'Valeur': params.taux_urssaf_mo || 22.9 },
    { 'Paramètre': 'Coefficient revente matériel', 'Valeur': params.coeff_revente || 1.71 },
    { 'Paramètre': 'Taux MO horaire (€/h)',        'Valeur': params.taux_mo_horaire || 45 },
    { 'Paramètre': 'TVA vente (%)',                 'Valeur': params.taux_tva || 10 },
    { 'Paramètre': 'TVA achat (%)',                 'Valeur': params.taux_tva_achat || 20 },
    { 'Paramètre': 'Export généré le',              'Valeur': formatDate(new Date().toISOString()) },
  ]

  const wsParams = XLSX.utils.json_to_sheet(rowsParams)
  styleHeader(wsParams, rowsParams.length)
  setColWidths(wsParams, [35, 20])
  XLSX.utils.book_append_sheet(wb, wsParams, 'Paramètres')

  // Téléchargement
  const mois = new Date().toISOString().substring(0, 7)
  XLSX.writeFile(wb, `ADC_Suivi_${mois}.xlsx`)
}

/** Style des en-têtes (couleur #4A90D9) */
function styleHeader(ws, rowCount) {
  if (!ws['!ref']) return
  const range = XLSX.utils.decode_range(ws['!ref'])
  for (let C = range.s.c; C <= range.e.c; C++) {
    const cell = ws[XLSX.utils.encode_cell({ r: 0, c: C })]
    if (!cell) continue
    cell.s = {
      fill: { patternType: 'solid', fgColor: { rgb: '4A90D9' } },
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    }
  }
}

function setColWidths(ws, widths) {
  ws['!cols'] = widths.map(w => ({ wch: w }))
}
