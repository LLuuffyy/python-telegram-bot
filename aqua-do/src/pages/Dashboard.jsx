import { useLiveQuery } from 'dexie-react-hooks'
import { TrendingUp, FileText, Users, Euro, Download } from 'lucide-react'
import { db } from '../db/database'
import { exportExcel } from '../components/excel/exportExcel'
import useAppStore from '../store/useAppStore'
import { formatEuro, formatDate, moisEnCours, labelStatut, badgeStatut, nomComplet } from '../utils/formatters'

export default function Dashboard() {
  const { showToast, params } = useAppStore()

  const stats = useLiveQuery(async () => {
    const devisList = await db.devis.toArray()
    const clients = await db.clients.count()
    const mois = moisEnCours()

    const devisMois = devisList.filter(d => (d.createdAt || '').startsWith(mois))
    const annee = new Date().getFullYear().toString()
    const devisAnnee = devisList.filter(d => (d.createdAt || '').startsWith(annee))

    const caHT_mois = devisMois.reduce((s, d) => s + (d.totalHT || 0), 0)
    const caHT_annee = devisAnnee.reduce((s, d) => s + (d.totalHT || 0), 0)
    const beneficeNet_annee = devisAnnee.reduce((s, d) => s + (d.beneficeNet || 0), 0)

    const byStatut = {}
    devisList.forEach(d => { byStatut[d.statut] = (byStatut[d.statut] || 0) + 1 })

    return { devisList, clients, caHT_mois, caHT_annee, beneficeNet_annee, byStatut }
  }, [])

  const recentDevis = useLiveQuery(async () => {
    const devs = await db.devis.orderBy('createdAt').reverse().limit(5).toArray()
    return Promise.all(devs.map(async d => {
      const client = d.clientId ? await db.clients.get(parseInt(d.clientId)) : null
      return { ...d, client }
    }))
  }, [])

  async function handleExportExcel() {
    try {
      const devisList = await db.devis.toArray()
      const enriched = await Promise.all(devisList.map(async d => {
        const client = d.clientId ? await db.clients.get(parseInt(d.clientId)) : null
        return { ...d, clientNom: client ? nomComplet(client) : '' }
      }))
      exportExcel(enriched, params)
      showToast('Export Excel généré !')
    } catch {
      showToast('Erreur export', 'danger')
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-gris-fond pb-20">
      {/* Header avec logo */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src="/ADC.svg" alt="Aqua Do" className="h-10 w-auto object-contain" />
            <div>
              <p className="font-titre font-bold text-anthracite text-base leading-tight">Aqua Do</p>
              <p className="text-gris-texte text-xs">Climatisation</p>
            </div>
          </div>
          <button onClick={handleExportExcel} className="btn-secondary !py-2 !px-3 text-sm">
            <Download size={16} /> Excel
          </button>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Bénéfice net mis en avant */}
        <div className="card bg-gradient-to-r from-bleu-principal to-bleu-fonce text-white">
          <p className="text-sm font-semibold opacity-80">Bénéfice net {new Date().getFullYear()}</p>
          <p className="font-titre font-bold text-4xl mt-1">
            {stats ? formatEuro(stats.beneficeNet_annee) : '—'}
          </p>
          <p className="text-xs opacity-70 mt-1">Après charges URSSAF</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="CA mois"
            value={stats ? formatEuro(stats.caHT_mois) : '—'}
            sub="HT ce mois"
            Icon={Euro}
            color="text-bleu-principal"
          />
          <StatCard
            label="CA année"
            value={stats ? formatEuro(stats.caHT_annee) : '—'}
            sub="HT cette année"
            Icon={TrendingUp}
            color="text-succes"
          />
          <StatCard
            label="Clients"
            value={stats?.clients ?? '—'}
            sub="enregistrés"
            Icon={Users}
            color="text-purple-500"
          />
          <StatCard
            label="Devis total"
            value={stats?.devisList?.length ?? '—'}
            sub="depuis le début"
            Icon={FileText}
            color="text-attention"
          />
        </div>

        {/* Répartition des statuts */}
        {stats && (
          <div className="card">
            <p className="section-title mb-3">Statuts des devis</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['en_cours',  'En cours',  stats.byStatut.en_cours  || 0],
                ['envoye',    'Envoyés',   stats.byStatut.envoye    || 0],
                ['accepte',   'Acceptés',  stats.byStatut.accepte   || 0],
                ['refuse',    'Refusés',   stats.byStatut.refuse    || 0],
              ].map(([s, l, n]) => (
                <div key={s} className="flex items-center justify-between bg-gris-fond rounded-xl px-3 py-2">
                  <span className={badgeStatut(s)}>{l}</span>
                  <span className="font-bold text-anthracite">{n}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Derniers devis */}
        <div className="card">
          <p className="section-title mb-3">5 derniers devis</p>
          {!recentDevis?.length ? (
            <p className="text-gris-texte text-sm text-center py-4">Aucun devis pour l'instant</p>
          ) : (
            <div className="space-y-2">
              {recentDevis.map(d => (
                <div key={d.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-anthracite truncate">{d.numero}</p>
                    <p className="text-xs text-gris-texte">{d.client ? nomComplet(d.client) : '—'} · {formatDate(d.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0 ml-3">
                    <span className={badgeStatut(d.statut)}>{labelStatut(d.statut)}</span>
                    <span className={`text-xs font-bold ${(d.beneficeNet || 0) >= 0 ? 'text-succes' : 'text-danger'}`}>
                      {formatEuro(d.beneficeNet || 0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, Icon, color }) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={18} className={color} />
        <span className="text-xs font-semibold text-gris-texte uppercase tracking-wide">{label}</span>
      </div>
      <p className={`font-titre font-bold text-2xl ${color}`}>{value}</p>
      <p className="text-xs text-gris-texte mt-0.5">{sub}</p>
    </div>
  )
}
