import type { Resident, ScanItem } from '../../../types'
import { ScanItemCard } from './ScanItemCard'

interface ScanQueueListProps {
  items: ScanItem[]
  residents: Resident[]
  onRetry: (item: ScanItem) => void
  onRemove: (itemId: string) => void
  onResidentChange: (itemId: string, residentId: string) => void
  onReread: (item: ScanItem) => void
}

export function ScanQueueList({
  items,
  residents,
  onRetry,
  onRemove,
  onResidentChange,
  onReread,
}: ScanQueueListProps) {
  if (items.length === 0) return null
  return (
    <div className="space-y-3" aria-live="polite">
      {items.map((item) => (
        <ScanItemCard
          key={item.id}
          item={item}
          residents={residents}
          onRetry={onRetry}
          onRemove={onRemove}
          onResidentChange={onResidentChange}
          onReread={onReread}
        />
      ))}
    </div>
  )
}
