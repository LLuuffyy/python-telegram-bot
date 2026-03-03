/**
 * calculs.js — Logique métier isolée (URSSAF Micro BIC + devis clim)
 * Tous les montants en HT, résultats arrondis à 2 décimales.
 */

/**
 * Calcule les totaux d'un devis
 * @param {Array} unites    — unités int/ext [{prixVente, qte}]
 * @param {Array} matdivs   — matériaux divers [{prixVente, qte}]
 * @param {Object} mo       — { type:'heures'|'forfait', heures, tauxHoraire, forfait }
 * @param {string} tauxTVA  — ex: '10'
 */
export function calculerDevis(unites = [], matdivs = [], mo = {}, tauxTVA = '10') {
  const totalMatHT = unites.reduce((s, u) => s + (parseFloat(u.prixVente) || 0) * (parseFloat(u.qte) || 1), 0)
  const totalMatdivHT = matdivs.reduce((s, m) => s + (parseFloat(m.prixVente) || 0) * (parseFloat(m.qte) || 1), 0)

  let totalMOHT = 0
  if (mo.type === 'heures') {
    totalMOHT = (parseFloat(mo.heures) || 0) * (parseFloat(mo.tauxHoraire) || 45)
  } else {
    totalMOHT = parseFloat(mo.forfait) || 0
  }

  const totalHT = totalMatHT + totalMatdivHT + totalMOHT
  const tva = totalHT * (parseFloat(tauxTVA) / 100)
  const totalTTC = totalHT + tva

  return {
    totalMatHT:    round2(totalMatHT),
    totalMatdivHT: round2(totalMatdivHT),
    totalMOHT:     round2(totalMOHT),
    totalHT:       round2(totalHT),
    tva:           round2(tva),
    totalTTC:      round2(totalTTC),
  }
}

/**
 * Calcule la rentabilité nette (Micro BIC)
 * @param {number} caMatHT       — CA marchandises HT (revente mat + matdiv)
 * @param {number} caMOHT        — CA main d'œuvre HT
 * @param {number} coutAchatHT   — Coût d'achat total HT (mat + matdiv)
 * @param {Object} params        — { taux_urssaf_mat, taux_urssaf_mo }
 */
export function calculerRentabilite(caMatHT, caMOHT, coutAchatHT, params = {}) {
  const tauxMat = parseFloat(params.taux_urssaf_mat || 13.3) / 100
  const tauxMO  = parseFloat(params.taux_urssaf_mo  || 22.9) / 100

  const chargesURSSAF_mat = caMatHT * tauxMat
  const chargesURSSAF_mo  = caMOHT  * tauxMO
  const totalCharges      = chargesURSSAF_mat + chargesURSSAF_mo

  const beneficeNet = caMatHT - chargesURSSAF_mat + caMOHT - chargesURSSAF_mo - coutAchatHT

  return {
    caMatHT:           round2(caMatHT),
    caMOHT:            round2(caMOHT),
    chargesURSSAF_mat: round2(chargesURSSAF_mat),
    chargesURSSAF_mo:  round2(chargesURSSAF_mo),
    totalCharges:      round2(totalCharges),
    coutAchatHT:       round2(coutAchatHT),
    beneficeNet:       round2(beneficeNet),
  }
}

/**
 * Back-calcul : matdiv HT nécessaire pour atteindre un objectif de bénéfice net
 * Formule : matdiv_revente = (B + coutAchat + chargesMO - caMO_net) / (1 - tauxMat)
 * où caMO_net = caMOHT - chargesURSSAF_mo
 */
export function backCalcMatdiv(objectif, caMOHT, coutAchatHT, matAchatHT, params = {}) {
  const tauxMat = parseFloat(params.taux_urssaf_mat || 13.3) / 100
  const tauxMO  = parseFloat(params.taux_urssaf_mo  || 22.9) / 100

  const chargesMO = caMOHT * tauxMO
  const moNet     = caMOHT - chargesMO

  // caMatHT_total = matUnites_revente + matdiv_revente
  // On cherche matdiv_revente tel que:
  // (caMatHT_total)*(1-tauxMat) + moNet - coutAchatHT = objectif
  // matdiv_revente*(1-tauxMat) = objectif - moNet + coutAchatHT - caMatActuel_unite*(1-tauxMat)
  // Ici on suppose caMatActuel_unite = matAchatHT * coeffRevente (fourni par caller)
  // Simplification : on retourne le montant TOTAL de CA mat nécessaire

  const numerateur  = objectif - moNet + coutAchatHT
  const denominateur = 1 - tauxMat

  if (denominateur === 0) return null

  const caMatNecessaire = numerateur / denominateur
  return round2(caMatNecessaire)
}

/** Couleur bénéfice selon objectif */
export function couleurBenefice(benefice, objectif) {
  if (objectif <= 0) return benefice >= 0 ? 'succes' : 'danger'
  if (benefice >= objectif)          return 'succes'
  if (benefice >= objectif * 0.5)    return 'attention'
  return 'danger'
}

/** Génère un numéro de devis : ex. DEV-2024-0042 */
export function genererNumeroDevis(annee, sequence) {
  return `DEV-${annee}-${String(sequence).padStart(4, '0')}`
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100
}
