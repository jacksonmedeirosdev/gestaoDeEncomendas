import { EmptyState } from '../../../components/ui/EmptyState'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import type { Package } from '../../../types'

interface MyPackagesListProps {
  packages: Package[]
  onPickupOnTheWay: (packageIds: string[]) => void
}

export function MyPackagesList({
  packages,
  onPickupOnTheWay,
}: MyPackagesListProps) {
  if (packages.length === 0) {
    return (
      <EmptyState
        title="Nenhuma encomenda pendente"
        description="Você não tem pacotes aguardando retirada no momento."
      />
    )
  }

  const allMarked = packages.every((item) => item.pickupOnTheWay)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {packages.map((packageItem) => (
          <article
            key={packageItem.id}
            className="rounded-xl border border-spidey-mist bg-surface p-4"
          >
            <img
              src={packageItem.packageImage}
              alt="Foto do pacote"
              className="h-40 w-full rounded-lg object-cover"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <StatusBadge status={packageItem.status} />
              {packageItem.pickupOnTheWay && (
                <span className="text-sm font-bold text-accent">A caminho</span>
              )}
            </div>
          </article>
        ))}
      </div>
      <button
        type="button"
        onClick={() =>
          onPickupOnTheWay(
            packages
              .filter((item) => !item.pickupOnTheWay)
              .map((item) => item.id),
          )
        }
        disabled={allMarked}
        className="min-h-11 rounded-lg border border-secondary px-4 py-2 font-semibold text-secondary disabled:cursor-not-allowed disabled:opacity-50"
      >
        Vou retirar
      </button>
    </div>
  )
}
