import { useState, useEffect, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { FileDown, Save, Plus, ChevronRight, Trash2, FileText } from 'lucide-react'
import { db, getAllParams } from '../db/database'
import Header from '../components/layout/Header'
import MaterielForm from '../components/devis/MaterielForm'
import MatdivList from '../components/devis/MatdivList'
import MOForm from '../components/devis/MOForm'
import RecapDevis from '../components/devis/RecapDevis'
import RentabilitePanel from '../components/devis/RentabilitePanel'
import ObjectifCalculator from '../components/devis/ObjectifCalculator'
import { calculerDevis, calculerRentabilite, genererNumeroDevis } from '../utils/calculs'
import { generatePDF } from '../components/pdf/generatePDF'
import useAppStore from '../store/useAppStore'
import { formatDate, nomComplet, labelStatut, badgeStatut } from '../utils/formatters'

const MO_DEFAUT = { type: 'heures', heures: '', tauxHoraire: '45', forfait: '', description: '' }

export default function Devis() {
  const { releveActif, showToast, setReleveActif } = useAppStore()
  const [mode, setMode] = useState(releveActif ? 'nouveau' : 'list')
  const [params, setParams] = useState({})
  const [unites, setUnites] = useState([])
  const [matdivs, setMatdivs] = useState([])
  const [mo, setMo] = useState(MO_DEFAUT)
  const [objectif, setObjectif] = useState('')
  const [statut, setStatut] = useState('en_cours')
  const [saving, setSaving] = useState(false)
  const [genPDF, setGenPDF] = useState(false)

  useEffect(() => {
    getAllParams().then(p => {
      setParams(p)
      setMo(prev => ({ ...prev, tauxHoraire: p.taux_mo_horaire || '45' }))
      setObjectif(p.objectif_benefice || '400')
    })
  }, [])

  useEffect(() => {
    if (releveActif) setMode('nouveau')
  }, [releveActif])

  const devisList = useLiveQuery(async () => {
    const devs = await db.devis.orderBy('createdAt').reverse().toArray()
    return Promise.all(devs.map(async d => {
      const client = d.clientId ? await db.clients.get(parseInt(d.clientId)) : null
      return { ...d, client }
    }))
  }, [])

  const coeffRevente = parseFloat(params.coeff_revente || 1.71)

  // Calculs en temps réel
  const totaux = useMemo(() =>
    calculerDevis(unites, matdivs, mo, params.taux_tva || '10'),
    [unites, matdivs, mo, params.taux_tva]
  )

  // Auto-entrepreneur non assujetti TVA : le coût réel = prixAchatHT × (1 + tauxTVAachat)
  const coutAchatTTC = useMemo(() => {
    const tauxTVAachat = parseFloat(params.taux_tva_achat || 20) / 100
    const matAchat = unites.reduce((s, u) => s + (parseFloat(u.prixAchat) || 0) * (parseInt(u.qte) || 1), 0)
    const divAchat = matdivs.reduce((s, m) => s + (parseFloat(m.prixAchat) || 0) * (parseFloat(m.qte) || 1), 0)
    return (matAchat + divAchat) * (1 + tauxTVAachat)
  }, [unites, matdivs, params])

  const rentabilite = useMemo(() =>
    calculerRentabilite(totaux.totalMatHT + totaux.totalMatdivHT, totaux.totalMOHT, coutAchatTTC, params),
    [totaux, coutAchatTTC, params]
  )

  async function handleSave() {
    if (!releveActif?.clientId && !releveActif) { showToast('Sélectionnez d\'abord un relevé', 'danger'); return }
    setSaving(true)
    try {
      const count = await db.devis.count()
      const numero = genererNumeroDevis(new Date().getFullYear(), count + 1)
      const data = {
        releveId: releveActif?.id || null,
        clientId: releveActif?.clientId || null,
        numero,
        statut,
        totalHT: totaux.totalHT,
        totalTTC: totaux.totalTTC,
        tva: totaux.tva,
        caMatHT: totaux.totalMatHT + totaux.totalMatdivHT,
        caMOHT: totaux.totalMOHT,
        coutAchatTTC,
        totalCharges: rentabilite.totalCharges,
        beneficeNet: rentabilite.beneficeNet,
        lignesData: JSON.stringify({ unites, matdivs, mo }),
        createdAt: new Date().toISOString(),
      }
      await db.devis.add(data)
      showToast('Devis enregistré !')
      setMode('list')
      setReleveActif(null)
      setUnites([]); setMatdivs([]); setMo(MO_DEFAUT)
    } catch (e) {
      showToast('Erreur sauvegarde', 'danger')
    } finally {
      setSaving(false)
    }
  }

  async function handlePDF(devisItem) {
    setGenPDF(true)
    try {
      const client = devisItem.client
      const releve = devisItem.releveId ? await db.releves.get(devisItem.releveId) : null
      const lignes = devisItem.lignesData ? JSON.parse(devisItem.lignesData) : { unites: [], matdivs: [], mo: {} }
      await generatePDF({ devis: devisItem, client, releve, ...lignes, params })
      showToast('PDF généré !')
    } catch (e) {
      showToast('Erreur PDF', 'danger')
    } finally {
      setGenPDF(false)
    }
  }

  async function handleDeleteDevis(d) {
    if (!confirm('Supprimer ce devis ?')) return
    await db.devis.delete(d.id)
    showToast('Devis supprimé')
  }

  if (mode === 'nouveau') {
    return (
      <div className="flex flex-col min-h-screen bg-gris-fond pb-24">
        <Header title="Nouveau devis" showBack onBack={() => { setMode('list'); setReleveActif(null) }} />
        <div className="p-4 space-y-4">
          {releveActif && (
            <div className="card bg-bleu-clair border border-bleu-principal">
              <p className="text-sm font-semibold text-bleu-fonce">
                📋 Relevé : {releveActif.adresse || formatDate(releveActif.date)}
              </p>
            </div>
          )}

          <MaterielForm unites={unites} onChange={setUnites} coeffRevente={coeffRevente} />
          <MatdivList items={matdivs} onChange={setMatdivs} coeffRevente={coeffRevente} />
          <MOForm mo={mo} onChange={setMo} tauxHoraireDefaut={parseFloat(params.taux_mo_horaire || 45)} />
          <RecapDevis totaux={totaux} />
          <RentabilitePanel rentabilite={rentabilite} objectif={parseFloat(objectif) || 0} />
          <ObjectifCalculator
            objectif={objectif}
            onObjectifChange={setObjectif}
            beneficeNet={rentabilite.beneficeNet}
            caMOHT={totaux.totalMOHT}
            coutAchatHT={coutAchatTTC}
            params={params}
          />

          {/* Statut */}
          <div className="card">
            <label className="field-label">Statut du devis</label>
            <div className="grid grid-cols-2 gap-2">
              {[['en_cours','En cours'],['envoye','Envoyé'],['accepte','Accepté'],['refuse','Refusé']].map(([v,l]) => (
                <button key={v} onClick={() => setStatut(v)}
                  className={`py-3 rounded-xl border-2 text-sm font-semibold transition-colors
                    ${statut === v ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
            <Save size={20} /> {saving ? 'Sauvegarde...' : 'Enregistrer le devis'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-gris-fond pb-20">
      <Header title="Devis" />
      <div className="p-4 space-y-4">
        <button onClick={() => setMode('nouveau')} className="btn-primary w-full">
          <Plus size={20} /> Nouveau devis
        </button>

        {!devisList ? (
          <p className="text-center text-gris-texte py-10">Chargement...</p>
        ) : devisList.length === 0 ? (
          <div className="text-center py-16">
            <FileText size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gris-texte font-semibold">Aucun devis</p>
          </div>
        ) : (
          <div className="space-y-3">
            {devisList.map(d => (
              <div key={d.id} className="card fade-in">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-anthracite text-sm">{d.numero}</p>
                      <span className={badgeStatut(d.statut)}>{labelStatut(d.statut)}</span>
                    </div>
                    <p className="text-sm text-gris-texte mt-0.5">{d.client ? nomComplet(d.client) : 'Client inconnu'}</p>
                    <p className="text-xs text-gris-texte mt-0.5">{formatDate(d.createdAt)}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-sm font-semibold text-bleu-principal">
                        TTC : {new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(d.totalTTC || 0)}
                      </span>
                      <span className={`text-sm font-bold ${(d.beneficeNet || 0) >= 0 ? 'text-succes' : 'text-danger'}`}>
                        Net : {new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(d.beneficeNet || 0)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button onClick={() => handlePDF(d)} disabled={genPDF} className="btn-primary flex-1 !py-2 text-sm">
                    <FileDown size={15} /> PDF
                  </button>
                  <button onClick={() => handleDeleteDevis(d)} className="btn-danger !py-2 !px-3">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
