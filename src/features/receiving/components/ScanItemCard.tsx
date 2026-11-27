import { Button } from '../../../components/ui/Button'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import { getResidentLocation, type Resident, type ScanItem } from '../../../types'
import { ResidentPicker } from './ResidentPicker'

interface ScanItemCardProps {
  item: ScanItem
  residents: Resident[]
  onRetry: (item: ScanItem) => void
  onRemove: (itemId: string) => void
  onResidentChange: (itemId: string, residentId: string) => void
  onReread: (item: ScanItem) => void
}

export function ScanItemCard({
  item,
  residents,
  onRetry,
  onRemove,
  onResidentChange,
  onReread,
}: ScanItemCardProps) {
  const suggested = residents.find(
    (resident) => resident.id === item.result?.residentIdSugerido,
  )
  const suggestedLocation = suggested
    ? getResidentLocation(suggested)
    : undefined

  return (
    <article className="space-y-3 rounded-xl border border-spidey-mist bg-surface p-4">
      <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
          <img
            src={item.labelImage}
            alt="Miniatura da etiqueta"
            className="h-28 w-full rounded-lg object-contain bg-background"
          />
          <img
            src={item.packageImage}
            alt="Miniatura do pacote"
            className="h-28 w-full rounded-lg object-contain bg-background"
          />
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge status={item.status} />
            <span className="text-sm text-text">Tentativas: {item.retryCount}</span>
          </div>
          {suggested && (
            <p className="text-sm text-text">
              Sugestão: <strong>{suggested.nomeCompleto}</strong>,{' '}
              {suggestedLocation?.type === 'torre' ? 'torre' : 'bloco'}{' '}
              {suggestedLocation?.value}, apt. {suggested.apartamento}
            </p>
          )}
          {item.result && (
            <p className="text-sm text-text">Confiança: {Math.round(item.result.confidence * 100)}%</p>
          )}
          {item.result && !item.residentIdSelecionado && (
            <p role="status" className="text-sm font-semibold text-status-review">
              Morador não encontrado com segurança na lista. Selecione-o manualmente.
            </p>
          )}
          {item.errorMessage && (
            <p role="alert" className="text-sm font-semibold text-status-error">{item.errorMessage}</p>
          )}
        </div>
      </div>

      {(item.status === 'revisao' || item.status === 'erro') && (
        <ResidentPicker
          residents={residents}
          value={item.residentIdSelecionado}
          onChange={(residentId) => onResidentChange(item.id, residentId)}
        />
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => onReread(item)}>Refazer leitura</Button>
        {item.status === 'erro' && (
          <Button variant="secondary" onClick={() => onRetry(item)}>Tentar novamente</Button>
        )}
        <Button variant="danger" onClick={() => onRemove(item.id)}>Remover</Button>
      </div>
    </article>
  )
}
