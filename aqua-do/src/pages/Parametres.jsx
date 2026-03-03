import { useState, useEffect, useRef } from 'react'
import { Save, Download, Upload, RotateCcw } from 'lucide-react'
import { db, getAllParams, setParam } from '../db/database'
import Header from '../components/layout/Header'
import useAppStore from '../store/useAppStore'

export default function Parametres() {
  const [form, setForm] = useState({
    entreprise_nom: 'Aqua Do Climatisation',
    entreprise_siret: '',
    entreprise_adresse: '',
    entreprise_telephone: '',
    entreprise_email: '',
    coeff_revente: '1.71',
    taux_urssaf_mat: '13.3',
    taux_urssaf_mo: '22.9',
    taux_mo_horaire: '45',
    taux_tva: '10',
    taux_tva_achat: '20',
    validite_devis: '30',
    objectif_benefice: '400',
    mentions_legales: '',
  })
  const [logoPreview, setLogoPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const logoRef = useRef()
  const importRef = useRef()
  const { showToast, setParams } = useAppStore()

  useEffect(() => {
    getAllParams().then(p => {
      setForm(prev => ({ ...prev, ...p }))
      if (p.logo_base64) setLogoPreview(p.logo_base64)
    })
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave() {
    setSaving(true)
    try {
      for (const [k, v] of Object.entries(form)) {
        await setParam(k, v)
      }
      if (logoPreview) await setParam('logo_base64', logoPreview)
      const updated = await getAllParams()
      setParams(updated)
      showToast('Paramètres sauvegardés')
    } catch {
      showToast('Erreur sauvegarde', 'danger')
    } finally {
      setSaving(false)
    }
  }

  function handleLogoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setLogoPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  async function handleExportBackup() {
    try {
      const data = {
        clients:    await db.clients.toArray(),
        releves:    await db.releves.toArray(),
        devis:      await db.devis.toArray(),
        lignes:     await db.lignes.toArray(),
        parametres: await db.parametres.toArray(),
        exportedAt: new Date().toISOString(),
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `ADC_Backup_${new Date().toISOString().split('T')[0]}.json`
      a.click(); URL.revokeObjectURL(url)
      showToast('Sauvegarde exportée')
    } catch {
      showToast('Erreur export', 'danger')
    }
  }

  async function handleImportBackup(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!confirm('Importer la sauvegarde ? Les données actuelles seront remplacées.')) return
      await db.transaction('rw', db.clients, db.releves, db.devis, db.lignes, db.parametres, async () => {
        await db.clients.clear(); if (data.clients?.length) await db.clients.bulkAdd(data.clients)
        await db.releves.clear(); if (data.releves?.length) await db.releves.bulkAdd(data.releves)
        await db.devis.clear();   if (data.devis?.length)   await db.devis.bulkAdd(data.devis)
        await db.lignes.clear();  if (data.lignes?.length)  await db.lignes.bulkAdd(data.lignes)
        await db.parametres.clear(); if (data.parametres?.length) await db.parametres.bulkAdd(data.parametres)
      })
      showToast('Sauvegarde importée — rechargez l\'app')
    } catch {
      showToast('Fichier invalide', 'danger')
    }
    e.target.value = ''
  }

  return (
    <div className="flex flex-col min-h-screen bg-gris-fond pb-24">
      <Header title="Paramètres" />

      <div className="p-4 space-y-4">
        {/* Entreprise */}
        <div className="card space-y-3">
          <p className="section-title">🏢 Mon entreprise</p>

          {/* Logo */}
          <div>
            <label className="field-label">Logo</label>
            {logoPreview
              ? <div className="flex items-center gap-3">
                  <img src={logoPreview} alt="logo" className="h-16 w-auto object-contain rounded-xl border border-gray-200" />
                  <button onClick={() => { setLogoPreview(''); logoRef.current.value = '' }} className="btn-ghost text-sm text-danger">Supprimer</button>
                </div>
              : <button onClick={() => logoRef.current?.click()} className="btn-secondary w-full">
                  <Upload size={18} /> Importer le logo
                </button>
            }
            <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
          </div>

          <div><label className="field-label">Nom de l'entreprise</label>
            <input className="input-field" value={form.entreprise_nom} onChange={e => set('entreprise_nom', e.target.value)} /></div>
          <div><label className="field-label">SIRET</label>
            <input className="input-field" value={form.entreprise_siret} onChange={e => set('entreprise_siret', e.target.value)} placeholder="XXX XXX XXX XXXXX" /></div>
          <div><label className="field-label">Adresse</label>
            <input className="input-field" value={form.entreprise_adresse} onChange={e => set('entreprise_adresse', e.target.value)} /></div>
          <div><label className="field-label">Téléphone</label>
            <input className="input-field" value={form.entreprise_telephone} onChange={e => set('entreprise_telephone', e.target.value)} type="tel" /></div>
          <div><label className="field-label">Email</label>
            <input className="input-field" value={form.entreprise_email} onChange={e => set('entreprise_email', e.target.value)} type="email" /></div>
        </div>

        {/* Calculs */}
        <div className="card space-y-3">
          <p className="section-title">🧮 Paramètres de calcul</p>

          <div><label className="field-label">Coefficient de revente matériel</label>
            <input className="input-field" value={form.coeff_revente} onChange={e => set('coeff_revente', e.target.value)} inputMode="decimal" />
            <p className="text-xs text-gris-texte mt-1">Ex: 1.71 = prix achat HT × 1,71 = prix de vente HT client</p></div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="field-label">URSSAF marchandises (%)</label>
              <input className="input-field" value={form.taux_urssaf_mat} onChange={e => set('taux_urssaf_mat', e.target.value)} inputMode="decimal" /></div>
            <div><label className="field-label">URSSAF prestations (%)</label>
              <input className="input-field" value={form.taux_urssaf_mo} onChange={e => set('taux_urssaf_mo', e.target.value)} inputMode="decimal" /></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div><label className="field-label">Taux MO horaire (€/h)</label>
              <input className="input-field" value={form.taux_mo_horaire} onChange={e => set('taux_mo_horaire', e.target.value)} inputMode="decimal" /></div>
            <div><label className="field-label">TVA vente client (%)</label>
              <div className="flex gap-2">
                {['10', '20'].map(t => (
                  <button key={t} onClick={() => set('taux_tva', t)}
                    className={`flex-1 py-3 rounded-xl border-2 font-bold transition-colors
                      ${form.taux_tva === t ? 'border-bleu-principal bg-bleu-clair text-bleu-fonce' : 'border-gray-200 text-gris-texte'}`}>
                    {t}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="field-label">TVA sur achats fournisseurs (%)</label>
            <input className="input-field" value={form.taux_tva_achat} onChange={e => set('taux_tva_achat', e.target.value)} inputMode="decimal" />
            <p className="text-xs text-gris-texte mt-1">Non récupérable (auto-entrepreneur). Utilisé pour calculer le coût réel TTC de vos achats.</p>
          </div>

          <div><label className="field-label">Objectif bénéfice net par défaut (€)</label>
            <input className="input-field" value={form.objectif_benefice} onChange={e => set('objectif_benefice', e.target.value)} inputMode="decimal" /></div>

          <div><label className="field-label">Validité devis (jours)</label>
            <input className="input-field" value={form.validite_devis} onChange={e => set('validite_devis', e.target.value)} inputMode="numeric" /></div>
        </div>

        {/* Mentions légales */}
        <div className="card">
          <p className="section-title mb-3">📄 Mentions légales</p>
          <textarea className="input-field resize-none min-h-[80px]"
            value={form.mentions_legales}
            onChange={e => set('mentions_legales', e.target.value)}
            placeholder="Devis valable 30 jours. TVA non applicable, art. 293B du CGI..." />
        </div>

        {/* Sauvegarder */}
        <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
          <Save size={20} /> {saving ? 'Sauvegarde...' : 'Sauvegarder les paramètres'}
        </button>

        {/* Backup */}
        <div className="card space-y-3">
          <p className="section-title">💾 Sauvegarde</p>
          <button onClick={handleExportBackup} className="btn-secondary w-full">
            <Download size={18} /> Exporter la sauvegarde (.json)
          </button>
          <button onClick={() => importRef.current?.click()} className="btn-ghost w-full border border-gray-200">
            <Upload size={18} /> Importer une sauvegarde
          </button>
          <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImportBackup} />
        </div>
      </div>
    </div>
  )
}
