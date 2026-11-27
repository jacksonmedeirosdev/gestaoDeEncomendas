import { useMemo } from 'react'
import { EmptyState } from '../components/ui/EmptyState'
import { StatusBadge } from '../components/ui/StatusBadge'
import { PageContainer } from '../components/layout/PageContainer'
import { getResidentLocation, type UserRole } from '../types'
import { useAppStore } from '../store/appStore'

interface HistoryPageProps {
  role: UserRole
}

function formatDate(value?: string) {
  if (!value) return 'Não informado'
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function HistoryPage({ role }: HistoryPageProps) {
  const currentUser = useAppStore((state) => state.currentUser)
  const residents = useAppStore((state) => state.residents)
  const allPackages = useAppStore((state) => state.packages)
  const packages = useMemo(
    () =>
      allPackages.filter(
      (item) =>
        item.status === 'entregue' &&
        (role === 'portaria' ||
          item.residentId === currentUser?.residentId),
      ),
    [allPackages, currentUser?.residentId, role],
  )

  return (
    <PageContainer
      title="Histórico"
      description={
        role === 'portaria'
          ? 'Encomendas entregues e retiradas.'
          : 'Encomendas retiradas anteriormente.'
      }
    >
      {packages.length === 0 ? (
        <EmptyState
          title="Nenhuma encomenda retirada"
          description="As retiradas confirmadas aparecerão neste histórico."
        />
      ) : (
        <div className="space-y-3">
          {packages.map((packageItem) => {
            const resident = residents.find(
              (item) => item.id === packageItem.residentId,
            )
            const location = resident
              ? getResidentLocation(resident)
              : null
            return (
              <article
                key={packageItem.id}
                className="rounded-xl border border-spidey-mist bg-surface p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    {role === 'portaria' && resident && (
                      <h2 className="font-bold text-secondary">
                        {resident.nomeCompleto}
                        {location
                          ? ` · ${location.type === 'bloco' ? 'Bloco' : 'Torre'} ${location.value} / Apto ${resident.apartamento}`
                          : ''}
                      </h2>
                    )}
                    <p className="text-sm text-text">
                      Recebido em {formatDate(packageItem.receivedAt)}
                    </p>
                    <p className="text-sm text-text">
                      Retirado em {formatDate(packageItem.deliveredAt)}
                    </p>
                    <p className="text-sm text-text">
                      Quem retirou: {packageItem.deliveredTo || 'Não informado'}
                    </p>
                  </div>
                  <StatusBadge status="entregue" />
                </div>
              </article>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
