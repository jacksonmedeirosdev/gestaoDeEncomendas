import { useMemo, useState } from 'react'
import { EmptyState } from '../../../components/ui/EmptyState'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import { getResidentLocation, type Package, type Resident } from '../../../types'
import { DeliverModal } from './DeliverModal'

interface PendingListProps {
  packages: Package[]
  residents: Resident[]
  onDeliver: (packageIds: string[], deliveredTo?: string) => void
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function PendingList({
  packages,
  residents,
  onDeliver,
}: PendingListProps) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [modalOpen, setModalOpen] = useState(false)

  const residentById = useMemo(
    () => new Map(residents.map((resident) => [resident.id, resident])),
    [residents],
  )
  const normalizedSearch = search.trim().toLowerCase()
  const filtered = packages.filter((packageItem) => {
    const resident = residentById.get(packageItem.residentId)
    if (!resident) return false
    const location = getResidentLocation(resident)
    return (
      !normalizedSearch ||
      resident.nomeCompleto.toLowerCase().includes(normalizedSearch) ||
      resident.apartamento.toLowerCase().includes(normalizedSearch) ||
      location.value.toLowerCase().includes(normalizedSearch)
    )
  })

  const togglePackage = (packageId: string) => {
    setSelected((current) =>
      current.includes(packageId)
        ? current.filter((id) => id !== packageId)
        : [...current, packageId],
    )
  }

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-text">
          Buscar morador
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nome, bloco ou apartamento"
          className="min-h-11 w-full rounded-lg border border-spidey-mist bg-surface px-3 py-2 outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
        />
      </label>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhuma encomenda pendente"
          description="Não há pacotes aguardando retirada para esta busca."
        />
      ) : (
        <>
          <div className="space-y-3">
            {filtered.map((packageItem) => {
              const resident = residentById.get(packageItem.residentId)
              if (!resident) return null
              const location = getResidentLocation(resident)
              return (
                <article
                  key={packageItem.id}
                  className="flex flex-col gap-3 rounded-xl border border-spidey-mist bg-surface p-4 sm:flex-row sm:items-center"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(packageItem.id)}
                    onChange={() => togglePackage(packageItem.id)}
                    aria-label={`Selecionar encomenda de ${resident.nomeCompleto}`}
                    className="h-5 w-5"
                  />
                  <img
                    src={packageItem.packageImage}
                    alt={`Pacote de ${resident.nomeCompleto}`}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-secondary">
                      {resident.nomeCompleto}
                    </h2>
                    <p className="text-sm text-text">
                      {location.type === 'bloco' ? 'Bloco' : 'Torre'}{' '}
                      {location.value} · Apto {resident.apartamento}
                    </p>
                    <p className="text-sm text-text">
                      Recebido em {formatDate(packageItem.receivedAt)}
                    </p>
                    {packageItem.pickupOnTheWay && (
                      <p className="mt-1 text-sm font-bold text-accent">
                        Morador informou que vai retirar
                      </p>
                    )}
                  </div>
                  <StatusBadge status="pendente" />
                </article>
              )
            })}
          </div>
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => setModalOpen(true)}
            className="min-h-11 rounded-lg bg-primary px-4 py-2 font-semibold text-spidey-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Registrar entrega ({selected.length})
          </button>
        </>
      )}

      <DeliverModal
        open={modalOpen}
        count={selected.length}
        onClose={() => setModalOpen(false)}
        onConfirm={(deliveredTo) => {
          onDeliver(selected, deliveredTo)
          setSelected([])
          setModalOpen(false)
        }}
      />
    </div>
  )
}
