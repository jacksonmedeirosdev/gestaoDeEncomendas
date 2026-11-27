import type { PackageStatus, ScanItemStatus } from '../../types'

interface StatusBadgeProps {
  status: PackageStatus | ScanItemStatus
}

const statusConfig: Record<
  PackageStatus | ScanItemStatus,
  { label: string; icon: string; className: string }
> = {
  pendente: { label: 'Pendente', icon: '◷', className: 'bg-status-pending text-spidey-white' },
  entregue: { label: 'Entregue', icon: '✓', className: 'bg-status-delivered text-spidey-white' },
  na_fila: { label: 'Na fila', icon: '⋯', className: 'bg-status-queued text-text' },
  lendo: { label: 'Lendo', icon: '◉', className: 'bg-status-reading text-spidey-white' },
  lido: { label: 'Lido', icon: '✓', className: 'bg-status-delivered text-spidey-white' },
  revisao: { label: 'Revisão', icon: '!', className: 'border-2 border-status-review bg-surface text-text' },
  erro: { label: 'Erro', icon: '×', className: 'bg-status-error text-spidey-white' },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${config.className}`}
    >
      <span aria-hidden="true">{config.icon}</span>
      {config.label}
    </span>
  )
}
