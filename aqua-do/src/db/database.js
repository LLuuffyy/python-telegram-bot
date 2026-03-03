import Dexie from 'dexie'

export const db = new Dexie('AquaDoCLIM')

db.version(1).stores({
  clients:    '++id, nom, prenom, ville, type, createdAt',
  releves:    '++id, clientId, date, adresse, statut, createdAt',
  photos:     '++id, releveId, categorie, createdAt',
  devis:      '++id, releveId, clientId, numero, statut, totalHT, totalTTC, beneficeNet, createdAt',
  lignes:     '++id, devisId, type',
  parametres: '++id, cle',
})

// Paramètres par défaut
export const PARAMS_DEFAUT = [
  { cle: 'entreprise_nom',        valeur: 'Aqua Do Climatisation' },
  { cle: 'entreprise_siret',      valeur: '' },
  { cle: 'entreprise_adresse',    valeur: '' },
  { cle: 'entreprise_telephone',  valeur: '' },
  { cle: 'entreprise_email',      valeur: '' },
  { cle: 'coeff_revente',         valeur: '1.71' },
  { cle: 'taux_urssaf_mat',       valeur: '13.3' },
  { cle: 'taux_urssaf_mo',        valeur: '22.9' },
  { cle: 'taux_mo_horaire',       valeur: '45' },
  { cle: 'taux_tva',              valeur: '10' },
  { cle: 'taux_tva_achat',       valeur: '20' },
  { cle: 'validite_devis',        valeur: '30' },
  { cle: 'objectif_benefice',     valeur: '400' },
  { cle: 'mentions_legales',      valeur: 'Devis valable 30 jours. TVA non applicable, art. 293 B du CGI si applicable.' },
  { cle: 'logo_base64',           valeur: '' },
]

export async function initDB() {
  const count = await db.parametres.count()
  if (count === 0) {
    await db.parametres.bulkAdd(PARAMS_DEFAUT)
  }
}

export async function getParam(cle) {
  const p = await db.parametres.where('cle').equals(cle).first()
  return p ? p.valeur : null
}

export async function setParam(cle, valeur) {
  const p = await db.parametres.where('cle').equals(cle).first()
  if (p) {
    await db.parametres.update(p.id, { valeur })
  } else {
    await db.parametres.add({ cle, valeur })
  }
}

export async function getAllParams() {
  const rows = await db.parametres.toArray()
  return Object.fromEntries(rows.map(r => [r.cle, r.valeur]))
}
