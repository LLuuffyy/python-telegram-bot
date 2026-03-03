/** Formate un montant en € avec 2 décimales */
export function formatEuro(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '0,00 €'
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/** Formate une date ISO en dd/mm/aaaa */
export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/** Retourne la date du jour au format ISO (YYYY-MM-DD) */
export function dateAujourdhui() {
  return new Date().toISOString().split('T')[0]
}

/** Initiales d'un client */
export function initiales(nom, prenom) {
  return `${(prenom || '').charAt(0)}${(nom || '').charAt(0)}`.toUpperCase()
}

/** Statut → badge class */
export function badgeStatut(statut) {
  const map = {
    'en_cours': 'badge-en-cours',
    'envoye':   'badge-envoye',
    'accepte':  'badge-accepte',
    'refuse':   'badge-refuse',
  }
  return 'badge ' + (map[statut] || 'badge-en-cours')
}

/** Statut → label lisible */
export function labelStatut(statut) {
  const map = {
    'en_cours': 'En cours',
    'envoye':   'Envoyé',
    'accepte':  'Accepté',
    'refuse':   'Refusé',
  }
  return map[statut] || statut
}

/** Nom complet */
export function nomComplet(client) {
  if (!client) return 'Client inconnu'
  return `${client.prenom || ''} ${client.nom || ''}`.trim()
}

/** Année en cours */
export function anneeEnCours() {
  return new Date().getFullYear()
}

/** Mois courant sous forme YYYY-MM */
export function moisEnCours() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
