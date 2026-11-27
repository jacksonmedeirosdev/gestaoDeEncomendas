import { StatusBadge } from '../../../components/ui/StatusBadge'
import { getResidentLocation, type Resident, type ScanItem } from '../../../types'

interface ResidentGroupListProps {
  items: ScanItem[]
  residents: Resident[]
}

export function ResidentGroupList({
  items,
  residents,
}: ResidentGroupListProps) {
  const groups = residents
    .map((resident) => ({
      resident,
      items: items.filter(
        (item) => item.residentIdSelecionado === resident.id,
      ),
    }))
    .filter((group) => group.items.length > 0)

  const unassigned = items.filter((item) => !item.residentIdSelecionado)

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-text">Por morador</h2>
      {groups.map(({ resident, items: residentItems }) => {
        const location = getResidentLocation(resident)
        const locationLabel = location.type === 'torre' ? 'Torre' : 'Bloco'
        return (
        <article
          key={resident.id}
          className="flex items-center justify-between gap-3 rounded-xl border border-spidey-mist bg-surface p-4"
        >
          <div>
            <p className="font-semibold text-text">{resident.nomeCompleto}</p>
            <p className="text-sm text-text-muted">
              {locationLabel} {location.value}, apt. {resident.apartamento}
            </p>
          </div>
          <StatusBadge status="pendente" />
          <strong className="text-primary">
            {residentItems.length}{' '}
            {residentItems.length === 1 ? 'pacote' : 'pacotes'}
          </strong>
        </article>
        )
      })}

      {unassigned.length > 0 && (
        <div className="space-y-2 rounded-xl border border-status-error bg-status-error/10 p-4">
          <p className="font-semibold text-status-error">
            Itens sem morador ({unassigned.length})
          </p>
          {unassigned.map((item) => (
            <p key={item.id} className="text-sm text-text">
              {item.id.slice(0, 18)} — status {item.status}
              {item.errorMessage ? `: ${item.errorMessage}` : ''}
            </p>
          ))}
        </div>
      )}
    </section>
  )
}
