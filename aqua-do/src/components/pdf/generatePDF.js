import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatEuro, formatDate } from '../../utils/formatters'

/**
 * Génère un PDF devis client
 * @param {Object} devisData  — { devis, client, releve, unites, matdivs, mo, params }
 */
export async function generatePDF(devisData) {
  const { devis, client, releve, unites = [], matdivs = [], mo = {}, params = {} } = devisData

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const BLEU = [74, 144, 217]    // #4A90D9
  const ANTHRACITE = [61, 61, 61] // #3D3D3D
  const GRIS_FOND = [244, 246, 249]
  const BLANC = [255, 255, 255]

  const pageW = 210
  const marginL = 15
  const marginR = 15

  // ─── EN-TÊTE ───────────────────────────────────────────────────────────────
  // Bande bleue en haut
  doc.setFillColor(...BLEU)
  doc.rect(0, 0, pageW, 32, 'F')

  // Logo (base64 si disponible)
  if (params.logo_base64) {
    try {
      doc.addImage(params.logo_base64, 'PNG', marginL, 4, 24, 24)
    } catch {}
  }

  // Nom entreprise
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...BLANC)
  doc.text(params.entreprise_nom || 'Aqua Do Climatisation', params.logo_base64 ? 45 : marginL, 14)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  if (params.entreprise_siret) doc.text(`SIRET : ${params.entreprise_siret}`, params.logo_base64 ? 45 : marginL, 20)
  if (params.entreprise_telephone) doc.text(`Tél : ${params.entreprise_telephone}`, params.logo_base64 ? 45 : marginL, 26)

  // N° DEVIS à droite
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(devis.numero || 'DEVIS', pageW - marginR, 14, { align: 'right' })
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`Date : ${formatDate(devis.createdAt)}`, pageW - marginR, 20, { align: 'right' })
  doc.text(`Validité : ${params.validite_devis || 30} jours`, pageW - marginR, 26, { align: 'right' })

  // ─── INFOS ENTREPRISE + CLIENT ─────────────────────────────────────────────
  let y = 42

  // Bloc entreprise (gauche)
  doc.setFontSize(8)
  doc.setTextColor(...ANTHRACITE)
  doc.setFont('helvetica', 'bold')
  doc.text(params.entreprise_nom || 'Aqua Do Climatisation', marginL, y)
  doc.setFont('helvetica', 'normal')
  if (params.entreprise_adresse) doc.text(params.entreprise_adresse, marginL, y + 5)
  if (params.entreprise_email)   doc.text(params.entreprise_email, marginL, y + 10)

  // Bloc client (droite)
  if (client) {
    doc.setFont('helvetica', 'bold')
    doc.text('CLIENT', pageW - marginR - 60, y)
    doc.setFont('helvetica', 'normal')
    doc.text(`${client.prenom || ''} ${client.nom || ''}`.trim(), pageW - marginR - 60, y + 5)
    if (client.adresse) doc.text(client.adresse, pageW - marginR - 60, y + 10)
    if (client.codePostal || client.ville) {
      doc.text(`${client.codePostal || ''} ${client.ville || ''}`.trim(), pageW - marginR - 60, y + 15)
    }
    if (client.telephone) doc.text(client.telephone, pageW - marginR - 60, y + 20)
  }

  y += 30

  // ─── DESCRIPTION CHANTIER ─────────────────────────────────────────────────
  if (releve?.adresse) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text('Chantier :', marginL, y)
    doc.setFont('helvetica', 'normal')
    doc.text(releve.adresse, marginL + 22, y)
    y += 6
  }

  // ─── TABLEAU FOURNITURES ──────────────────────────────────────────────────
  y += 4
  const rowsMat = []

  unites.forEach(u => {
    const label = [u.marque, u.modele, u.puissance ? `${u.puissance} kW` : ''].filter(Boolean).join(' ')
    rowsMat.push([
      label || 'Unité de climatisation',
      u.qte || 1,
      formatEuro(parseFloat(u.prixVente) || 0),
      formatEuro((parseFloat(u.prixVente) || 0) * (parseInt(u.qte) || 1)),
    ])
  })

  matdivs.forEach(m => {
    rowsMat.push([
      m.designation || 'Matériel divers',
      m.qte || 1,
      formatEuro(parseFloat(m.prixVente) || 0),
      formatEuro((parseFloat(m.prixVente) || 0) * (parseFloat(m.qte) || 1)),
    ])
  })

  if (rowsMat.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Fournitures', 'Qté', 'P.U. HT', 'Total HT']],
      body: rowsMat,
      theme: 'striped',
      headStyles: { fillColor: BLEU, textColor: BLANC, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8, textColor: ANTHRACITE },
      alternateRowStyles: { fillColor: GRIS_FOND },
      columnStyles: { 0: { cellWidth: 90 }, 1: { halign: 'center', cellWidth: 15 }, 2: { halign: 'right', cellWidth: 35 }, 3: { halign: 'right', cellWidth: 35 } },
      margin: { left: marginL, right: marginR },
    })
    y = doc.lastAutoTable.finalY + 6
  }

  // ─── TABLEAU MAIN D'ŒUVRE ─────────────────────────────────────────────────
  if (mo && (mo.heures || mo.forfait)) {
    const totalMO = mo.type === 'heures'
      ? (parseFloat(mo.heures) || 0) * (parseFloat(mo.tauxHoraire) || 45)
      : parseFloat(mo.forfait) || 0

    const moDesc = mo.description || 'Pose et mise en service'
    const moDetail = mo.type === 'heures'
      ? `${mo.heures}h × ${formatEuro(parseFloat(mo.tauxHoraire) || 45)}/h`
      : 'Forfait'

    autoTable(doc, {
      startY: y,
      head: [['Main d\'œuvre', 'Détail', 'Total HT']],
      body: [[moDesc, moDetail, formatEuro(totalMO)]],
      theme: 'striped',
      headStyles: { fillColor: BLEU, textColor: BLANC, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8, textColor: ANTHRACITE },
      columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 50 }, 2: { halign: 'right', cellWidth: 35 } },
      margin: { left: marginL, right: marginR },
    })
    y = doc.lastAutoTable.finalY + 6
  }

  // ─── TOTAUX ────────────────────────────────────────────────────────────────
  const tauxTVA = parseFloat(params.taux_tva || 10) / 100
  const totalHT = devis.totalHT || 0
  const tva = totalHT * tauxTVA
  const totalTTC = totalHT + tva

  autoTable(doc, {
    startY: y,
    body: [
      ['', 'Total HT', formatEuro(totalHT)],
      ['', `TVA (${params.taux_tva || 10}%)`, formatEuro(tva)],
      ['', 'TOTAL TTC', formatEuro(totalTTC)],
    ],
    theme: 'plain',
    bodyStyles: { fontSize: 9, textColor: ANTHRACITE },
    columnStyles: { 0: { cellWidth: 90 }, 1: { cellWidth: 50, fontStyle: 'bold' }, 2: { halign: 'right', cellWidth: 35, fontStyle: 'bold' } },
    didParseCell(data) {
      if (data.row.index === 2) {
        data.cell.styles.fillColor = BLEU
        data.cell.styles.textColor = BLANC
        data.cell.styles.fontStyle = 'bold'
        data.cell.styles.fontSize = 11
      }
    },
    margin: { left: marginL, right: marginR },
  })
  y = doc.lastAutoTable.finalY + 10

  // ─── SIGNATURE ────────────────────────────────────────────────────────────
  const sigY = Math.max(y, 230)
  doc.setDrawColor(180, 180, 180)
  doc.setFontSize(8)
  doc.setTextColor(...ANTHRACITE)
  doc.text('Bon pour accord — Date : ___________', marginL, sigY)
  doc.text('Signature :', marginL, sigY + 8)
  doc.rect(marginL, sigY + 11, 80, 20)

  // ─── PIED DE PAGE ─────────────────────────────────────────────────────────
  const footerY = 285
  doc.setFontSize(7)
  doc.setTextColor(150, 150, 150)
  const footer = params.mentions_legales || `Devis valable ${params.validite_devis || 30} jours.`
  doc.text(footer, pageW / 2, footerY, { align: 'center', maxWidth: pageW - 30 })
  if (params.entreprise_siret) {
    doc.text(`SIRET : ${params.entreprise_siret}`, pageW / 2, footerY + 4, { align: 'center' })
  }

  // Sauvegarde
  const filename = `Devis_${devis.numero || 'ADC'}_${client ? client.nom : ''}.pdf`
  doc.save(filename)
}
