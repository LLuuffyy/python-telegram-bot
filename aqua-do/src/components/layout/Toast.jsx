import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react'
import useAppStore from '../../store/useAppStore'

export default function Toast() {
  const { toast } = useAppStore()
  if (!toast) return null

  const styles = {
    succes:    { bg: 'bg-succes',    Icon: CheckCircle },
    attention: { bg: 'bg-attention', Icon: AlertTriangle },
    danger:    { bg: 'bg-danger',    Icon: XCircle },
  }
  const { bg, Icon } = styles[toast.type] || styles.succes

  return (
    <div className={`fixed top-20 left-4 right-4 z-50 ${bg} text-white rounded-xl px-4 py-3 shadow-lg
                     flex items-center gap-3 fade-in`}>
      <Icon size={20} />
      <span className="font-semibold text-sm">{toast.message}</span>
    </div>
  )
}
