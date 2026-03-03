import { Phone, Mail, MapPin, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { initiales, nomComplet } from '../../utils/formatters'

export default function ClientCard({ client, onSelect, onEdit, onDelete }) {
  return (
    <div className="card fade-in">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-11 h-11 rounded-full bg-bleu-clair flex items-center justify-center flex-shrink-0">
          <span className="font-titre font-bold text-bleu-fonce text-sm">
            {initiales(client.nom, client.prenom)}
          </span>
        </div>

        {/* Infos */}
        <div className="flex-1 min-w-0" onClick={() => onSelect(client)}>
          <div className="flex items-center justify-between">
            <p className="font-semibold text-anthracite truncate">{nomComplet(client)}</p>
            <span className={`badge text-[10px] ml-2 flex-shrink-0
              ${client.type === 'professionnel' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
              {client.type === 'professionnel' ? 'Pro' : 'Particulier'}
            </span>
          </div>
          {(client.codePostal || client.ville) && (
            <p className="text-gris-texte text-sm flex items-center gap-1 mt-0.5">
              <MapPin size={12} /> {client.codePostal} {client.ville}
            </p>
          )}
          {client.telephone && (
            <p className="text-gris-texte text-sm flex items-center gap-1 mt-0.5">
              <Phone size={12} /> {client.telephone}
            </p>
          )}
          {client.email && (
            <p className="text-gris-texte text-xs flex items-center gap-1 mt-0.5 truncate">
              <Mail size={12} /> {client.email}
            </p>
          )}
        </div>

        <ChevronRight size={18} className="text-gray-300 flex-shrink-0 mt-1" onClick={() => onSelect(client)} />
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
        <button onClick={() => onEdit(client)} className="btn-secondary flex-1 !py-2 text-sm">
          <Pencil size={15} /> Modifier
        </button>
        <button onClick={() => onDelete(client)} className="btn-danger flex-1 !py-2 text-sm">
          <Trash2 size={15} /> Supprimer
        </button>
      </div>
    </div>
  )
}
